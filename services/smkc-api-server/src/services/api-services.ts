import { createHash, randomUUID, timingSafeEqual } from "node:crypto";
import { ApiError } from "../lib/errors.ts";
import {
  SlidingWindowRateLimiter,
  generateOpaqueToken,
  hashTokenSha256,
  verifyPasswordArgon2id,
} from "../lib/security.ts";
import type { IApiRepositories } from "../repositories/interfaces.ts";
import type {
  AdminPermission,
  AdminUserRecord,
  ApplicationStatusCode,
  AuthSessionRecord,
  VerificationStatusCode,
} from "../types/api.ts";

export interface SubmitApplicationRequest {
  idempotencyKey: string;
  programmeCode: string;
  courseSlug: string;
  applicant: {
    fullName: string;
    genderCode: string;
    dateOfBirthIso: string;
    mobileNumber: string;
    emailAddress?: string;
    highestEducationCode: string;
    addressLine: string;
    claimedCityCode: string;
    pinCode: string;
    residenceProofType: string;
  };
  eligibilityResponses: Array<{
    criterionId: string;
    answerCode: "yes" | "no" | "acknowledged" | "not_applicable";
    selectedEducationCode?: string;
  }>;
  documents: Array<{
    docRequirementId: string;
    originalFileName: string;
    contentType: string;
    fileSizeBytes: number;
    sha256Digest: string;
    isApplicable?: boolean;
  }>;
  declarationAccepted: boolean;
}

export interface AuthenticatedSession {
  session: AuthSessionRecord;
  user: Omit<AdminUserRecord, "passwordHash">;
}

function validateIsoDob(dob: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dob.trim());
  if (!m) {
    throw new ApiError({
      code: "VALIDATION_FAILED",
      messageEn: "Invalid date of birth format (YYYY-MM-DD required).",
      messageMr: "जन्मतारखेचा फॉरमॅट अवैध आहे (YYYY-MM-DD आवश्यक).",
      fieldErrors: { dateOfBirthIso: "invalid_date_format" },
    });
  }
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (
    dt.getUTCFullYear() !== y ||
    dt.getUTCMonth() !== mo - 1 ||
    dt.getUTCDate() !== d
  ) {
    throw new ApiError({
      code: "VALIDATION_FAILED",
      messageEn: "Invalid calendar date of birth.",
      messageMr: "अवैध कॅलेंडर जन्मतारीख.",
      fieldErrors: { dateOfBirthIso: "invalid_date_format" },
    });
  }
  const now = new Date();
  if (dt.getTime() > now.getTime()) {
    throw new ApiError({
      code: "VALIDATION_FAILED",
      messageEn: "Date of birth cannot be in the future.",
      messageMr: "जन्मतारीख भविष्यातील असू शकत नाही.",
      fieldErrors: { dateOfBirthIso: "future_date" },
    });
  }
  let age = now.getUTCFullYear() - y;
  if (
    now.getUTCMonth() + 1 < mo ||
    (now.getUTCMonth() + 1 === mo && now.getUTCDate() < d)
  ) {
    age -= 1;
  }
  return age;
}

export class SmkcApiServices {
  private readonly repos: IApiRepositories;
  private readonly rateLimiter: SlidingWindowRateLimiter;
  private readonly allowSyntheticAuth: boolean;
  private readonly idleTimeoutSeconds: number;
  private readonly absoluteLifetimeSeconds: number;

  constructor(options: {
    repos: IApiRepositories;
    rateLimiter?: SlidingWindowRateLimiter;
    allowSyntheticAuth?: boolean;
    idleTimeoutSeconds?: number;
    absoluteLifetimeSeconds?: number;
  }) {
    this.repos = options.repos;
    this.rateLimiter = options.rateLimiter ?? new SlidingWindowRateLimiter();
    this.allowSyntheticAuth = options.allowSyntheticAuth ?? false;
    this.idleTimeoutSeconds = options.idleTimeoutSeconds ?? 1800;
    this.absoluteLifetimeSeconds = options.absoluteLifetimeSeconds ?? 28800;
  }

  // --- Public Catalogue ---
  async getProgrammes() {
    return this.repos.listProgrammes();
  }

  async getProgrammeByCode(programmeCode: string) {
    const prog = await this.repos.findProgrammeByCode(programmeCode.trim());
    if (!prog) {
      throw new ApiError({
        code: "UNKNOWN_PROGRAMME",
        messageEn: `Unknown programme "${programmeCode}".`,
        messageMr: `अज्ञात कार्यक्रम "${programmeCode}".`,
      });
    }
    const courses = await this.repos.listCoursesByProgramme(prog.programmeCode);
    return {
      programme: prog,
      courseCount: courses.length,
      totalListedSeatCapacity: courses.reduce((s, c) => s + c.listedSeatCapacity, 0),
    };
  }

  async getProgrammeCourses(programmeCode: string) {
    await this.getProgrammeByCode(programmeCode);
    return this.repos.listCoursesByProgramme(programmeCode.trim());
  }

  async getCourseDetailBySlug(slug: string) {
    const course = await this.repos.findCourseBySlug(slug.trim());
    if (!course) {
      throw new ApiError({
        code: "UNKNOWN_COURSE",
        messageEn: `Unknown course "${slug}".`,
        messageMr: `अज्ञात अभ्यासक्रम "${slug}".`,
      });
    }
    const [criteria, documentRequirements] = await Promise.all([
      this.repos.listCourseCriteria(course.courseId),
      this.repos.listDocumentRequirements(course.courseId),
    ]);
    return { course, criteria, documentRequirements };
  }

  async getCourseAvailability(slug: string) {
    const course = await this.repos.findCourseBySlug(slug.trim());
    if (!course) {
      throw new ApiError({
        code: "UNKNOWN_COURSE",
        messageEn: `Unknown course "${slug}".`,
        messageMr: `अज्ञात अभ्यासक्रम "${slug}".`,
      });
    }
    const [prog, cap] = await Promise.all([
      this.repos.findProgrammeByCode(course.programmeCode),
      this.repos.getCourseCapacity(course.courseId),
    ]);

    if (!prog || !prog.registrationOpen) {
      return {
        courseSlug: course.slug,
        isOpen: false,
        reasonCode: "NOT_YET_OPEN" as const,
      };
    }

    if (
      !cap ||
      cap.isPermanentlyClosed ||
      cap.receivedCount >= cap.approvedApplicationLimit
    ) {
      return {
        courseSlug: course.slug,
        isOpen: false,
        reasonCode: "CAPACITY_EXHAUSTED" as const,
      };
    }

    return {
      courseSlug: course.slug,
      isOpen: true,
      reasonCode: "OPEN" as const,
    };
  }

  // --- Atomic Application Submission ---
  async submitApplication(
    rawPayload: unknown,
    callerScopeKey: string,
    correlationId: string
  ) {
    if (!rawPayload || typeof rawPayload !== "object" || Array.isArray(rawPayload)) {
      throw new ApiError({
        code: "INVALID_REQUEST",
        messageEn: "Application payload must be a JSON object.",
        messageMr: "अर्ज तपशील JSON ऑब्जेक्ट स्वरूपात असावा.",
      });
    }

    const p = rawPayload as Partial<SubmitApplicationRequest> & Record<string, unknown>;
    const allowedTop = new Set([
      "idempotencyKey",
      "programmeCode",
      "courseSlug",
      "applicant",
      "eligibilityResponses",
      "documents",
      "declarationAccepted",
    ]);
    for (const key of Object.keys(p)) {
      if (!allowedTop.has(key)) {
        throw new ApiError({
          code: "INVALID_REQUEST",
          messageEn: `Unexpected request property: ${key}`,
          messageMr: `विनंतीमध्ये अनपेक्षित घटक: ${key}`,
        });
      }
    }

    const idempotencyRaw = typeof p.idempotencyKey === "string" ? p.idempotencyKey.trim() : "";
    const programmeCode = typeof p.programmeCode === "string" ? p.programmeCode.trim() : "";
    const courseSlug = typeof p.courseSlug === "string" ? p.courseSlug.trim() : "";

    if (idempotencyRaw.length < 8 || !programmeCode || !courseSlug) {
      throw new ApiError({
        code: "VALIDATION_FAILED",
        messageEn: "idempotencyKey, programmeCode, and courseSlug are required.",
        messageMr: "idempotencyKey, programmeCode आणि courseSlug आवश्यक आहेत.",
      });
    }

    const prog = await this.repos.findProgrammeByCode(programmeCode);
    if (!prog) {
      throw new ApiError({
        code: "UNKNOWN_PROGRAMME",
        messageEn: `Unknown programme "${programmeCode}".`,
        messageMr: `अज्ञात कार्यक्रम "${programmeCode}".`,
      });
    }
    const course = await this.repos.findCourseBySlug(courseSlug);
    if (!course) {
      throw new ApiError({
        code: "UNKNOWN_COURSE",
        messageEn: `Unknown course "${courseSlug}".`,
        messageMr: `अज्ञात अभ्यासक्रम "${courseSlug}".`,
      });
    }
    if (course.programmeCode !== prog.programmeCode) {
      throw new ApiError({
        code: "PROGRAMME_COURSE_MISMATCH",
        messageEn: `Course "${courseSlug}" does not belong to "${programmeCode}".`,
        messageMr: `अभ्यासक्रम "${courseSlug}" हा "${programmeCode}" शी संबंधित नाही.`,
      });
    }
    if (!prog.registrationOpen) {
      throw new ApiError({
        code: "REGISTRATION_UNAVAILABLE",
        messageEn: "Registration is not currently open for this programme.",
        messageMr: "या कार्यक्रमाची नोंदणी सध्या सुरू नाही.",
      });
    }

    if (!p.applicant || p.declarationAccepted !== true) {
      throw new ApiError({
        code: "VALIDATION_FAILED",
        messageEn: "Applicant details and declaration acceptance are required.",
        messageMr: "अर्जदाराचा तपशील व प्रतिज्ञापत्र संमती आवश्यक आहे.",
      });
    }

    const age = validateIsoDob(p.applicant.dateOfBirthIso ?? "");
    if (!/^[6-9]\d{9}$/.test((p.applicant.mobileNumber ?? "").trim())) {
      throw new ApiError({
        code: "VALIDATION_FAILED",
        messageEn: "Valid 10-digit mobile number is required.",
        messageMr: "वैध १० अंकी मोबाईल क्रमांक आवश्यक आहे.",
        fieldErrors: { mobileNumber: "invalid_mobile" },
      });
    }
    if (!/^\d{6}$/.test((p.applicant.pinCode ?? "").trim())) {
      throw new ApiError({
        code: "VALIDATION_FAILED",
        messageEn: "Valid 6-digit PIN code is required.",
        messageMr: "वैध ६ अंकी पिन कोड आवश्यक आहे.",
        fieldErrors: { pinCode: "invalid_pin" },
      });
    }

    const criteria = await this.repos.listCourseCriteria(course.courseId);
    const critMap = new Map(
      criteria.filter((c) => c.entryType !== "note").map((c) => [c.criterionId, c])
    );
    const responses = Array.isArray(p.eligibilityResponses) ? p.eligibilityResponses : [];
    for (const r of responses) {
      if (!critMap.has(r.criterionId)) {
        throw new ApiError({
          code: "VALIDATION_FAILED",
          messageEn: `Invalid criterionId "${r.criterionId}".`,
          messageMr: `अवैध पात्रता निकष "${r.criterionId}".`,
        });
      }
    }

    const docReqs = await this.repos.listDocumentRequirements(course.courseId);
    const docReqMap = new Map(docReqs.map((d) => [d.docRequirementId, d]));
    const docs = Array.isArray(p.documents) ? p.documents : [];
    for (const d of docs) {
      if (!docReqMap.has(d.docRequirementId)) {
        throw new ApiError({
          code: "VALIDATION_FAILED",
          messageEn: `Invalid docRequirementId "${d.docRequirementId}".`,
          messageMr: `अवैध दस्तऐवज आवश्यकता "${d.docRequirementId}".`,
        });
      }
    }

    const scopedIdempotencyKey = `${callerScopeKey}:${idempotencyRaw}`;
    const payloadSha256 = createHash("sha256")
      .update(
        JSON.stringify({
          programmeCode,
          courseSlug,
          applicant: p.applicant,
          eligibilityResponses: responses,
          documents: docs,
        })
      )
      .digest("hex");

    return this.repos.runInTransaction(async (tx) => {
      const existingIdem = await this.repos.findIdempotency(
        scopedIdempotencyKey,
        tx
      );
      if (existingIdem) {
        if (existingIdem.payloadSha256 !== payloadSha256) {
          throw new ApiError({
            code: "DUPLICATE_IDEMPOTENCY_CONFLICT",
            messageEn: "Idempotency key was reused with a conflicting payload.",
            messageMr: "हाच व्यवहार क्रमांक वेगळ्या अर्जासह पुन्हा वापरला गेला आहे.",
          });
        }
        const ack = await this.getAcknowledgement(existingIdem.applicationNumber);
        return { replayedFromIdempotency: true, acknowledgement: ack };
      }

      const cap = await this.repos.lockCourseCapacityForUpdate(course.courseId, tx);
      if (
        !cap ||
        cap.isPermanentlyClosed ||
        cap.receivedCount >= cap.approvedApplicationLimit
      ) {
        throw new ApiError({
          code: "CAPACITY_EXHAUSTED",
          messageEn: `Application limit reached for "${course.slug}". Registration is permanently closed.`,
          messageMr: `"${course.slug}" अभ्यासक्रमाची अर्ज मर्यादा पूर्ण झाल्याने नोंदणी कायमची बंद झाली आहे.`,
        });
      }

      const applicationId = await this.repos.allocateApplicationId(tx);
      const refSeq = await this.repos.allocateSyntheticRefSequence(tx);
      const year = new Date().getUTCFullYear();
      const applicationNumber = `DEMO-SMKC-${year}-${String(refSeq).padStart(6, "0")}`;

      const docVerifications = docReqs.map((req) => {
        const submittedDoc = docs.find((d) => d.docRequirementId === req.docRequirementId);
        const isApp = submittedDoc ? submittedDoc.isApplicable !== false : false;
        return {
          itemId: req.docRequirementId,
          verificationStatus: (!isApp && req.requirementStatus === "conditional"
            ? "NOT_APPLICABLE"
            : "PENDING") as VerificationStatusCode,
          remarks: "",
        };
      });

      const critVerifications = criteria
        .filter((c) => c.entryType !== "note")
        .map((c) => ({
          itemId: c.criterionId,
          verificationStatus: "PENDING" as VerificationStatusCode,
          remarks: "",
        }));

      const createdApp = await this.repos.insertApplicationBundle(
        {
          applicationId,
          applicationNumber,
          programmeCode: prog.programmeCode,
          courseId: course.courseId,
          isSynthetic: true,
          applicant: {
            fullName: p.applicant!.fullName.trim(),
            genderCode: p.applicant!.genderCode.trim(),
            dateOfBirthIso: p.applicant!.dateOfBirthIso.trim(),
            calculatedAgeAtSubmit: age,
            mobileNumber: p.applicant!.mobileNumber.trim(),
            emailAddress: p.applicant!.emailAddress?.trim() ?? null,
            highestEducationCode: p.applicant!.highestEducationCode.trim(),
            addressLine: p.applicant!.addressLine.trim(),
            claimedCityCode: p.applicant!.claimedCityCode.trim(),
            pinCode: p.applicant!.pinCode.trim(),
            residenceProofType: p.applicant!.residenceProofType.trim(),
          },
          eligibilityResponses: responses.map((r) => ({
            criterionId: r.criterionId,
            displayOrder: critMap.get(r.criterionId)!.displayOrder,
            answerCode: r.answerCode,
            selectedEducationCode: r.selectedEducationCode ?? null,
          })),
          documents: docs.map((d) => ({
            docRequirementId: d.docRequirementId,
            storageObjectId: `priv-${randomUUID()}`,
            normalizedFilename: d.originalFileName.replace(/[^a-zA-Z0-9._-]/g, "_"),
            detectedContentType: d.contentType,
            fileSizeBytes: d.fileSizeBytes,
            sha256Digest: d.sha256Digest,
            scanStatus: "UNSCANNED",
            isApplicable: d.isApplicable !== false,
          })),
          criterionVerifications: critVerifications,
          documentVerifications: docVerifications,
          actorId: "system:api-submission",
        },
        tx
      );

      const nextReceived = cap.receivedCount + 1;
      const reachedLimit = nextReceived >= cap.approvedApplicationLimit;
      await this.repos.saveCourseCapacity(
        {
          ...cap,
          receivedCount: nextReceived,
          pendingScrutinyCount: cap.pendingScrutinyCount + 1,
          isPermanentlyClosed: reachedLimit,
          closedAtIso: reachedLimit ? new Date().toISOString() : cap.closedAtIso,
        },
        tx
      );

      await this.repos.insertIdempotency(
        {
          idempotencyKey: scopedIdempotencyKey,
          programmeCode: prog.programmeCode,
          courseId: course.courseId,
          payloadSha256,
          applicationId: createdApp.applicationId,
          applicationNumber: createdApp.applicationNumber,
        },
        tx
      );

      await this.repos.appendApplicationAudit(
        {
          entityType: "APPLICATION",
          entityId: createdApp.applicationNumber,
          actionType: "APPLICATION_CREATED",
          previousState: null,
          newState: JSON.stringify({ status: "SUBMITTED", courseSlug: course.slug }),
          actorId: "system:api-submission",
          correlationId,
        },
        tx
      );

      if (reachedLimit) {
        await this.repos.appendApplicationAudit(
          {
            entityType: "COURSE_CAPACITY",
            entityId: course.courseCode,
            actionType: "REGISTRATION_CLOSED",
            previousState: "OPEN",
            newState: "PERMANENTLY_CLOSED",
            actorId: "system:api-submission",
            correlationId,
          },
          tx
        );
      }

      return {
        replayedFromIdempotency: false,
        acknowledgement: {
          isDemonstration: true,
          applicationNumber: createdApp.applicationNumber,
          programmeCode: prog.programmeCode,
          programmeNameMr: prog.nameMr,
          programmeNameEn: prog.nameEn,
          courseCode: course.courseCode,
          courseSlug: course.slug,
          courseName: course.courseName,
          applicantDisplayName: p.applicant!.fullName.trim(),
          submittedAtIso: createdApp.submittedAtIso,
          status: createdApp.statusCode,
        },
      };
    });
  }

  async getAcknowledgement(reference: string) {
    const normalized = reference.trim().toUpperCase();
    const app = await this.repos.findApplicationByNumber(normalized);
    if (!app) {
      throw new ApiError({
        code: "INVALID_APPLICATION_REFERENCE",
        messageEn: `Application "${normalized}" not found.`,
        messageMr: `अर्ज "${normalized}" सापडला नाही.`,
      });
    }
    const [prog, applicant, courses] = await Promise.all([
      this.repos.findProgrammeByCode(app.programmeCode),
      this.repos.findApplicantByApplicationId(app.applicationId),
      this.repos.listCoursesByProgramme(app.programmeCode),
    ]);
    const course = courses.find((c) => c.courseId === app.courseId);
    return {
      isDemonstration: true,
      applicationNumber: app.applicationNumber,
      programmeCode: app.programmeCode,
      programmeNameMr: prog?.nameMr ?? "",
      programmeNameEn: prog?.nameEn ?? "",
      courseCode: course?.courseCode ?? "",
      courseSlug: course?.slug ?? "",
      courseName: course?.courseName ?? "",
      applicantDisplayName: applicant?.fullName ?? "",
      submittedAtIso: app.submittedAtIso,
      status: app.statusCode,
    };
  }

  // --- Citizen Tracking with Mandatory Reference-Bound Verification ---
  async issueTrackingChallenge(applicationNumber: string) {
    if (!this.allowSyntheticAuth) {
      throw new ApiError({
        code: "UNRESOLVED_MANDATORY_POLICY",
        messageEn: "Citizen OTP verification is pending departmental gateway approval.",
        messageMr: "नागरिक ओटीपी पडताळणी सेवा अद्याप विभागीय मंजुरीसाठी प्रलंबित आहे.",
      });
    }
    const normalized = applicationNumber.trim().toUpperCase();
    const challengeId = `chal-${randomUUID()}`;
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    const otpDigestSha256 = hashTokenSha256(`${challengeId}:${otp}`);
    await this.repos.saveVerificationChallenge({
      challengeId,
      applicationNumber: normalized,
      channelCode: "SYNTHETIC_OTP_TEST",
      otpDigestSha256,
      expiresAtMs: Date.now() + 5 * 60 * 1000,
      attemptsRemaining: 3,
      isConsumed: false,
    });
    return { challengeId, syntheticTestOtp: otp };
  }

  async trackApplication(input: {
    applicationNumber: string;
    challengeId: string;
    otpCode: string;
  }) {
    if (!this.allowSyntheticAuth) {
      throw new ApiError({
        code: "UNRESOLVED_MANDATORY_POLICY",
        messageEn: "Public tracking requires approved identity verification (PD-06).",
        messageMr: "अर्जाची स्थिती पाहण्यासाठी अधिकृत ओळख पडताळणी आवश्यक आहे.",
      });
    }
    const normalized = input.applicationNumber.trim().toUpperCase();
    const challenge = await this.repos.findVerificationChallenge(input.challengeId);
    if (
      !challenge ||
      challenge.applicationNumber !== normalized ||
      challenge.isConsumed ||
      Date.now() > challenge.expiresAtMs ||
      challenge.attemptsRemaining <= 0
    ) {
      throw new ApiError({
        code: "FORBIDDEN_OPERATION",
        messageEn: "Verification challenge is invalid, expired, or consumed.",
        messageMr: "पडताळणी कोड अवैध, कालबाह्य किंवा आधीच वापरलेला आहे.",
      });
    }

    const expected = Buffer.from(challenge.otpDigestSha256, "hex");
    const provided = Buffer.from(
      hashTokenSha256(`${challenge.challengeId}:${input.otpCode.trim()}`),
      "hex"
    );
    if (expected.length !== provided.length || !timingSafeEqual(expected, provided)) {
      await this.repos.updateVerificationChallenge({
        ...challenge,
        attemptsRemaining: challenge.attemptsRemaining - 1,
      });
      throw new ApiError({
        code: "UNAUTHORIZED_OPERATION",
        messageEn: "Invalid verification code.",
        messageMr: "अवैध पडताळणी कोड.",
      });
    }

    await this.repos.updateVerificationChallenge({
      ...challenge,
      isConsumed: true,
    });

    const app = await this.repos.findApplicationByNumber(normalized);
    if (!app) {
      throw new ApiError({
        code: "INVALID_APPLICATION_REFERENCE",
        messageEn: `Application "${normalized}" not found.`,
        messageMr: `अर्ज "${normalized}" सापडला नाही.`,
      });
    }
    const [courses, history] = await Promise.all([
      this.repos.listCoursesByProgramme(app.programmeCode),
      this.repos.listStatusHistory(app.applicationId),
    ]);
    const course = courses.find((c) => c.courseId === app.courseId);

    return {
      applicationNumber: app.applicationNumber,
      programmeCode: app.programmeCode,
      courseCode: course?.courseCode ?? "",
      courseName: course?.courseName ?? "",
      submittedAtIso: app.submittedAtIso,
      status: app.statusCode,
      decisionAtIso: app.decisionAtIso,
      rejectionReasonEn: app.statusCode === "REJECTED" ? app.rejectionReasonEn : null,
      rejectionReasonMr: app.statusCode === "REJECTED" ? app.rejectionReasonMr : null,
      statusHistory: history,
    };
  }

  // --- Auth & RBAC ---
  async login(
    username: string,
    password: string,
    clientBucketKey: string
  ): Promise<{ rawToken: string; csrfToken: string; user: AuthenticatedSession["user"] }> {
    if (!this.allowSyntheticAuth) {
      throw new ApiError({
        code: "UNRESOLVED_MANDATORY_POLICY",
        messageEn: "Administrative authentication is unavailable pending identity infrastructure.",
        messageMr: "अधिकृत अधिकारी प्रमाणीकरण प्रणाली अद्याप प्रलंबित आहे.",
      });
    }

    const userKey = `login:${username.trim().toLowerCase()}`;
    const clientKey = `client:${clientBucketKey}`;
    this.rateLimiter.consume(userKey, 5, 15 * 60 * 1000, 15 * 60 * 1000, Date.now(), false);
    this.rateLimiter.consume(clientKey, 20, 15 * 60 * 1000, 15 * 60 * 1000, Date.now(), false);

    const user = username.trim()
      ? await this.repos.findAdminUserByUsername(username.trim())
      : null;
    const valid =
      user !== null &&
      password.length > 0 &&
      (await verifyPasswordArgon2id(password, user.passwordHash));

    if (!user || !valid || user.accountStatus !== "ACTIVE") {
      this.rateLimiter.consume(userKey, 5, 15 * 60 * 1000, 15 * 60 * 1000, Date.now(), true);
      this.rateLimiter.consume(clientKey, 20, 15 * 60 * 1000, 15 * 60 * 1000, Date.now(), true);
      await this.repos.recordLoginAttempt({
        username: username.trim().toLowerCase(),
        clientBucketKey,
        wasSuccess: false,
        failureReasonCode: "INVALID_CREDENTIALS",
      });
      await this.repos.appendSecurityAudit({
        eventType: "AUTH_LOGIN_FAILED",
        actorId: "system:auth",
        userId: user?.userId ?? null,
        outcome: "DENIED",
        reasonCode: "INVALID_CREDENTIALS",
      });
      throw new ApiError({
        code: "UNAUTHORIZED_OPERATION",
        messageEn: "Invalid User ID or password.",
        messageMr: "अवैध युजर आयडी किंवा पासवर्ड.",
      });
    }

    this.rateLimiter.reset(userKey);
    const rawToken = generateOpaqueToken(32);
    const csrfToken = generateOpaqueToken(24);
    const now = Date.now();
    const session: AuthSessionRecord = {
      sessionId: `sess-${randomUUID()}`,
      tokenDigestSha256: hashTokenSha256(rawToken),
      csrfToken,
      userId: user.userId,
      permissionVersion: user.permissionVersion,
      providerType: "SYNTHETIC_TEST_PROVIDER",
      idleExpiresAtIso: new Date(now + this.idleTimeoutSeconds * 1000).toISOString(),
      absoluteExpiresAtIso: new Date(now + this.absoluteLifetimeSeconds * 1000).toISOString(),
      revokedAtIso: null,
      revokeReason: null,
    };

    await this.repos.insertSession(session);
    await this.repos.recordLoginAttempt({
      username: user.username,
      clientBucketKey,
      wasSuccess: true,
      failureReasonCode: null,
    });
    await this.repos.appendSecurityAudit({
      eventType: "AUTH_LOGIN_SUCCESS",
      actorId: `user:${user.userId}`,
      userId: user.userId,
      sessionId: session.sessionId,
      outcome: "ALLOWED",
    });

    const { passwordHash: _omitted, ...publicUser } = user;
    void _omitted;
    return { rawToken, csrfToken, user: publicUser };
  }

  async resolveSession(rawToken: string | null | undefined): Promise<AuthenticatedSession> {
    if (!rawToken?.trim()) {
      throw new ApiError({
        code: "UNAUTHORIZED_OPERATION",
        messageEn: "Authentication is required.",
        messageMr: "प्रमाणीकरण आवश्यक आहे.",
      });
    }
    const session = await this.repos.findSessionByTokenDigest(
      hashTokenSha256(rawToken.trim())
    );
    if (!session || session.revokedAtIso !== null) {
      throw new ApiError({
        code: "UNAUTHORIZED_OPERATION",
        messageEn: "Invalid or revoked session.",
        messageMr: "अवैध किंवा रद्द केलेले सत्र.",
      });
    }

    const now = Date.now();
    if (
      now > Date.parse(session.idleExpiresAtIso) ||
      now > Date.parse(session.absoluteExpiresAtIso)
    ) {
      await this.repos.updateSession({
        ...session,
        revokedAtIso: new Date(now).toISOString(),
        revokeReason: "EXPIRED",
      });
      throw new ApiError({
        code: "UNAUTHORIZED_OPERATION",
        messageEn: "Session expired.",
        messageMr: "सत्राची मुदत संपली आहे.",
      });
    }

    const user = await this.repos.findAdminUserById(session.userId);
    if (
      !user ||
      user.accountStatus !== "ACTIVE" ||
      user.permissionVersion !== session.permissionVersion
    ) {
      await this.repos.updateSession({
        ...session,
        revokedAtIso: new Date(now).toISOString(),
        revokeReason: "USER_OR_PERMISSION_CHANGED",
      });
      throw new ApiError({
        code: "UNAUTHORIZED_OPERATION",
        messageEn: "Session invalidated due to account or permission change.",
        messageMr: "खाते किंवा परवानग्या बदलल्यामुळे सत्र रद्द केले गेले आहे.",
      });
    }

    const nextIdle = Math.min(
      now + this.idleTimeoutSeconds * 1000,
      Date.parse(session.absoluteExpiresAtIso)
    );
    const updatedSession = {
      ...session,
      idleExpiresAtIso: new Date(nextIdle).toISOString(),
    };
    await this.repos.updateSession(updatedSession);

    const { passwordHash: _omitted, ...publicUser } = user;
    void _omitted;
    return { session: updatedSession, user: publicUser };
  }

  async logout(rawToken: string | null | undefined): Promise<void> {
    if (!rawToken?.trim()) return;
    const session = await this.repos.findSessionByTokenDigest(
      hashTokenSha256(rawToken.trim())
    );
    if (!session || session.revokedAtIso !== null) return;
    await this.repos.updateSession({
      ...session,
      revokedAtIso: new Date().toISOString(),
      revokeReason: "USER_LOGOUT",
    });
    await this.repos.appendSecurityAudit({
      eventType: "SESSION_LOGOUT",
      actorId: `user:${session.userId}`,
      userId: session.userId,
      sessionId: session.sessionId,
      outcome: "INFO",
    });
  }

  private async authorize(
    auth: AuthenticatedSession,
    permission: AdminPermission,
    programmeCode?: string,
    resourceId?: string
  ): Promise<void> {
    if (!auth.user.effectivePermissions.includes(permission)) {
      await this.repos.appendSecurityAudit({
        eventType: "PERMISSION_FAILED",
        actorId: `user:${auth.user.userId}`,
        userId: auth.user.userId,
        sessionId: auth.session.sessionId,
        resourceId: resourceId ?? null,
        permissionChecked: permission,
        outcome: "DENIED",
        reasonCode: "MISSING_PERMISSION",
      });
      throw new ApiError({
        code: "FORBIDDEN_OPERATION",
        messageEn: `Missing required permission: ${permission}.`,
        messageMr: `आवश्यक परवानगी (${permission}) उपलब्ध नाही.`,
      });
    }
    if (
      programmeCode &&
      !auth.user.allowedProgrammeCodes.includes("*") &&
      !auth.user.allowedProgrammeCodes.includes(programmeCode)
    ) {
      await this.repos.appendSecurityAudit({
        eventType: "ACCESS_DENIED",
        actorId: `user:${auth.user.userId}`,
        userId: auth.user.userId,
        sessionId: auth.session.sessionId,
        resourceId: resourceId ?? programmeCode,
        permissionChecked: permission,
        outcome: "DENIED",
        reasonCode: "PROGRAMME_SCOPE_MISMATCH",
      });
      throw new ApiError({
        code: "FORBIDDEN_OPERATION",
        messageEn: "Access denied outside assigned programme scope.",
        messageMr: "नेमलेल्या कार्यक्रमाबाहेरील प्रवेश नाकारला आहे.",
      });
    }
  }

  // --- Admin Scrutiny, Decisions & Reporting ---
  async getDashboardReport(auth: AuthenticatedSession, programmeCode: string) {
    await this.authorize(auth, "dashboard:view", programmeCode);
    const rows = await this.repos.getCourseReportingRows(programmeCode);
    return {
      programmeCode,
      totalCourses: rows.length,
      totalListedCapacity: rows.reduce((s, r) => s + r.listedSeatCapacity, 0),
      totalReceivedCount: rows.reduce((s, r) => s + r.receivedCount, 0),
      submittedCount: rows.reduce((s, r) => s + r.submittedCount, 0),
      underReviewCount: rows.reduce((s, r) => s + r.underReviewCount, 0),
      acceptedCount: rows.reduce((s, r) => s + r.acceptedCount, 0),
      rejectedCount: rows.reduce((s, r) => s + r.rejectedCount, 0),
      pendingScrutinyCount: rows.reduce((s, r) => s + r.pendingScrutinyCount, 0),
      courses: rows,
    };
  }

  async listAdminApplications(
    auth: AuthenticatedSession,
    programmeCode: string,
    statusCode?: ApplicationStatusCode
  ) {
    await this.authorize(auth, "applications:view", programmeCode);
    return this.repos.listApplications({ programmeCode, statusCode });
  }

  async getAdminApplicationDetail(auth: AuthenticatedSession, reference: string) {
    const app = await this.repos.findApplicationByNumber(reference.trim().toUpperCase());
    if (!app) {
      throw new ApiError({
        code: "INVALID_APPLICATION_REFERENCE",
        messageEn: `Application "${reference}" not found.`,
        messageMr: `अर्ज "${reference}" सापडला नाही.`,
      });
    }
    await this.authorize(auth, "applications:view", app.programmeCode, app.applicationNumber);
    const canViewApplicant = auth.user.effectivePermissions.includes(
      "applications:view_applicant_details"
    );
    const canViewDocs = auth.user.effectivePermissions.includes(
      "applications:view_documents"
    );

    const [applicant, documents, eligVerif, docVerif, history, decision] =
      await Promise.all([
        canViewApplicant ? this.repos.findApplicantByApplicationId(app.applicationId) : null,
        canViewDocs ? this.repos.listApplicationDocuments(app.applicationId) : [],
        this.repos.listEligibilityVerifications(app.applicationId),
        this.repos.listDocumentVerifications(app.applicationId),
        this.repos.listStatusHistory(app.applicationId),
        this.repos.findDecisionByApplicationId(app.applicationId),
      ]);

    return {
      application: app,
      applicant,
      documents,
      eligibilityVerifications: eligVerif,
      documentVerifications: docVerif,
      statusHistory: history,
      decision,
    };
  }

  async startScrutiny(
    auth: AuthenticatedSession,
    reference: string,
    correlationId: string
  ) {
    const normalized = reference.trim().toUpperCase();
    return this.repos.runInTransaction(async (tx) => {
      const app = await this.repos.lockApplicationForUpdate(normalized, tx);
      if (!app) {
        throw new ApiError({
          code: "INVALID_APPLICATION_REFERENCE",
          messageEn: `Application "${normalized}" not found.`,
          messageMr: `अर्ज "${normalized}" सापडला नाही.`,
        });
      }
      await this.authorize(auth, "scrutiny:start", app.programmeCode, app.applicationNumber);
      if (app.statusCode !== "SUBMITTED") {
        throw new ApiError({
          code: "INVALID_STATUS_TRANSITION",
          messageEn: `Cannot start scrutiny from status "${app.statusCode}".`,
          messageMr: `"${app.statusCode}" स्थितीवरून तपासणी सुरू करता येत नाही.`,
        });
      }

      await this.repos.updateApplicationStatus(
        app.applicationId,
        "UNDER_REVIEW",
        null,
        false,
        tx
      );
      await this.repos.appendStatusHistory(
        {
          applicationId: app.applicationId,
          previousStatus: "SUBMITTED",
          newStatus: "UNDER_REVIEW",
          actorId: `user:${auth.user.userId}`,
          reasonMr: null,
          reasonEn: null,
        },
        tx
      );
      await this.repos.appendApplicationAudit(
        {
          entityType: "SCRUTINY",
          entityId: app.applicationNumber,
          actionType: "SCRUTINY_STARTED",
          previousState: "SUBMITTED",
          newState: "UNDER_REVIEW",
          actorId: `user:${auth.user.userId}`,
          correlationId,
        },
        tx
      );
      return { applicationNumber: app.applicationNumber, status: "UNDER_REVIEW" as const };
    });
  }

  async verifyEligibilityCriterion(
    auth: AuthenticatedSession,
    reference: string,
    criterionId: string,
    status: VerificationStatusCode,
    remarks: string,
    correlationId: string
  ) {
    const normalized = reference.trim().toUpperCase();
    return this.repos.runInTransaction(async (tx) => {
      const app = await this.repos.lockApplicationForUpdate(normalized, tx);
      if (!app) {
        throw new ApiError({
          code: "INVALID_APPLICATION_REFERENCE",
          messageEn: `Application "${normalized}" not found.`,
          messageMr: `अर्ज "${normalized}" सापडला नाही.`,
        });
      }
      await this.authorize(
        auth,
        "scrutiny:verify_eligibility",
        app.programmeCode,
        app.applicationNumber
      );
      if (app.statusCode === "ACCEPTED" || app.statusCode === "REJECTED") {
        throw new ApiError({
          code: "INVALID_STATUS_TRANSITION",
          messageEn: "Cannot modify verification on finalized application.",
          messageMr: "अंतिम निर्णय झालेल्या अर्जाची तपासणी बदलता येत नाही.",
        });
      }
      await this.repos.updateEligibilityVerification(
        app.applicationId,
        criterionId,
        status,
        remarks.trim(),
        auth.user.userId,
        tx
      );
      await this.repos.appendApplicationAudit(
        {
          entityType: "SCRUTINY",
          entityId: app.applicationNumber,
          actionType: "ELIGIBILITY_VERIFIED",
          previousState: null,
          newState: `${criterionId}:${status}`,
          actorId: `user:${auth.user.userId}`,
          correlationId,
          remarks: remarks.trim() || null,
        },
        tx
      );
      return { applicationNumber: app.applicationNumber, criterionId, status };
    });
  }

  async verifyDocumentItem(
    auth: AuthenticatedSession,
    reference: string,
    docRequirementId: string,
    status: VerificationStatusCode,
    remarks: string,
    correlationId: string
  ) {
    const normalized = reference.trim().toUpperCase();
    return this.repos.runInTransaction(async (tx) => {
      const app = await this.repos.lockApplicationForUpdate(normalized, tx);
      if (!app) {
        throw new ApiError({
          code: "INVALID_APPLICATION_REFERENCE",
          messageEn: `Application "${normalized}" not found.`,
          messageMr: `अर्ज "${normalized}" सापडला नाही.`,
        });
      }
      await this.authorize(
        auth,
        "scrutiny:verify_documents",
        app.programmeCode,
        app.applicationNumber
      );
      if (app.statusCode === "ACCEPTED" || app.statusCode === "REJECTED") {
        throw new ApiError({
          code: "INVALID_STATUS_TRANSITION",
          messageEn: "Cannot modify document verification on finalized application.",
          messageMr: "अंतिम निर्णय झालेल्या अर्जाची दस्तऐवज तपासणी बदलता येत नाही.",
        });
      }
      await this.repos.updateDocumentVerification(
        app.applicationId,
        docRequirementId,
        status,
        remarks.trim(),
        auth.user.userId,
        tx
      );
      await this.repos.appendApplicationAudit(
        {
          entityType: "SCRUTINY",
          entityId: app.applicationNumber,
          actionType: "DOCUMENT_VERIFIED",
          previousState: null,
          newState: `${docRequirementId}:${status}`,
          actorId: `user:${auth.user.userId}`,
          correlationId,
          remarks: remarks.trim() || null,
        },
        tx
      );
      return { applicationNumber: app.applicationNumber, docRequirementId, status };
    });
  }

  async acceptApplication(
    auth: AuthenticatedSession,
    reference: string,
    correlationId: string
  ) {
    const normalized = reference.trim().toUpperCase();
    return this.repos.runInTransaction(async (tx) => {
      const app = await this.repos.lockApplicationForUpdate(normalized, tx);
      if (!app) {
        throw new ApiError({
          code: "INVALID_APPLICATION_REFERENCE",
          messageEn: `Application "${normalized}" not found.`,
          messageMr: `अर्ज "${normalized}" सापडला नाही.`,
        });
      }
      await this.authorize(auth, "applications:accept", app.programmeCode, app.applicationNumber);
      if (app.statusCode !== "UNDER_REVIEW") {
        throw new ApiError({
          code: "INVALID_STATUS_TRANSITION",
          messageEn: `Cannot accept application in status "${app.statusCode}".`,
          messageMr: `"${app.statusCode}" स्थितीतील अर्ज मंजूर करता येत नाही.`,
        });
      }

      const cap = await this.repos.lockCourseCapacityForUpdate(app.courseId, tx);
      if (!cap) {
        throw new ApiError({
          code: "TRANSACTION_FAILURE",
          messageEn: "Course capacity record missing.",
          messageMr: "अभ्यासक्रम क्षमता नोंद उपलब्ध नाही.",
        });
      }

      await this.repos.updateApplicationStatus(
        app.applicationId,
        "ACCEPTED",
        null,
        true,
        tx
      );
      await this.repos.saveCourseCapacity(
        {
          ...cap,
          acceptedCount: cap.acceptedCount + 1,
          pendingScrutinyCount: Math.max(0, cap.pendingScrutinyCount - 1),
        },
        tx
      );
      const decision = await this.repos.insertDecision(
        {
          applicationId: app.applicationId,
          decisionCode: "ACCEPTED",
          rejectionReasonMr: null,
          rejectionReasonEn: null,
          decidedByUserId: auth.user.userId,
          receivedCountAtDecision: cap.receivedCount,
        },
        tx
      );
      await this.repos.appendStatusHistory(
        {
          applicationId: app.applicationId,
          previousStatus: "UNDER_REVIEW",
          newStatus: "ACCEPTED",
          actorId: `user:${auth.user.userId}`,
          reasonMr: null,
          reasonEn: null,
        },
        tx
      );
      await this.repos.appendApplicationAudit(
        {
          entityType: "APPLICATION",
          entityId: app.applicationNumber,
          actionType: "APPLICATION_ACCEPTED",
          previousState: "UNDER_REVIEW",
          newState: "ACCEPTED",
          actorId: `user:${auth.user.userId}`,
          correlationId,
        },
        tx
      );
      return decision;
    });
  }

  async rejectApplication(
    auth: AuthenticatedSession,
    reference: string,
    rejectionReason: string,
    correlationId: string
  ) {
    const trimmedReason = rejectionReason.trim();
    if (!trimmedReason) {
      throw new ApiError({
        code: "MISSING_REJECTION_REASON",
        messageEn: "A non-empty rejection reason is mandatory (BR-08).",
        messageMr: "अर्ज नामंजूर करताना स्पष्ट कारण नोंदवणे बंधनकारक आहे (BR-08).",
      });
    }

    const normalized = reference.trim().toUpperCase();
    return this.repos.runInTransaction(async (tx) => {
      const app = await this.repos.lockApplicationForUpdate(normalized, tx);
      if (!app) {
        throw new ApiError({
          code: "INVALID_APPLICATION_REFERENCE",
          messageEn: `Application "${normalized}" not found.`,
          messageMr: `अर्ज "${normalized}" सापडला नाही.`,
        });
      }
      await this.authorize(auth, "applications:reject", app.programmeCode, app.applicationNumber);
      if (app.statusCode !== "UNDER_REVIEW") {
        throw new ApiError({
          code: "INVALID_STATUS_TRANSITION",
          messageEn: `Cannot reject application in status "${app.statusCode}".`,
          messageMr: `"${app.statusCode}" स्थितीतील अर्ज नामंजूर करता येत नाही.`,
        });
      }

      const cap = await this.repos.lockCourseCapacityForUpdate(app.courseId, tx);
      if (!cap) {
        throw new ApiError({
          code: "TRANSACTION_FAILURE",
          messageEn: "Course capacity record missing.",
          messageMr: "अभ्यासक्रम क्षमता नोंद उपलब्ध नाही.",
        });
      }

      await this.repos.updateApplicationStatus(
        app.applicationId,
        "REJECTED",
        trimmedReason,
        true,
        tx
      );
      // BR-03 & BR-04: Never decrement receivedCount or reopen closed registration
      await this.repos.saveCourseCapacity(
        {
          ...cap,
          rejectedCount: cap.rejectedCount + 1,
          pendingScrutinyCount: Math.max(0, cap.pendingScrutinyCount - 1),
          receivedCount: cap.receivedCount,
          isPermanentlyClosed: cap.isPermanentlyClosed,
        },
        tx
      );
      const decision = await this.repos.insertDecision(
        {
          applicationId: app.applicationId,
          decisionCode: "REJECTED",
          rejectionReasonMr: trimmedReason,
          rejectionReasonEn: trimmedReason,
          decidedByUserId: auth.user.userId,
          receivedCountAtDecision: cap.receivedCount,
        },
        tx
      );
      await this.repos.appendStatusHistory(
        {
          applicationId: app.applicationId,
          previousStatus: "UNDER_REVIEW",
          newStatus: "REJECTED",
          actorId: `user:${auth.user.userId}`,
          reasonMr: trimmedReason,
          reasonEn: trimmedReason,
        },
        tx
      );
      await this.repos.appendApplicationAudit(
        {
          entityType: "APPLICATION",
          entityId: app.applicationNumber,
          actionType: "APPLICATION_REJECTED",
          previousState: "UNDER_REVIEW",
          newState: "REJECTED",
          actorId: `user:${auth.user.userId}`,
          correlationId,
          remarks: trimmedReason,
        },
        tx
      );
      return decision;
    });
  }
}
