import "server-only";
import { createHash, randomInt, randomUUID, timingSafeEqual } from "node:crypto";
import { normalizeApplicationReferenceInput } from "@/config/application-status.config";
import { BackendError } from "@/lib/backend/errors";
import type { IApplicantVerificationChallengeRepository } from "@/repositories/security-interfaces";
import type { TrackingAuthorizationContext } from "@/types/backend";
import type { ApplicantVerificationChallenge } from "@/types/security";

export interface IApplicantVerificationProvider {
  issueChallenge(
    applicationNumber: string,
    nowMs?: number
  ): Promise<{ challengeId: string; syntheticTestOtp: string; expiresAtMs: number }>;
  verifyChallenge(
    challengeId: string,
    applicationNumber: string,
    otpCode: string,
    nowMs?: number
  ): Promise<TrackingAuthorizationContext>;
}

function digestOtp(otp: string, challengeId: string): string {
  return createHash("sha256").update(`${challengeId}:${otp}`, "utf8").digest("hex");
}

/**
 * Isolated synthetic applicant verification provider supporting time-limited,
 * attempt-bounded, single-use challenges bound strictly to a single application reference.
 *
 * Production SMS OTP delivery remains disabled pending departmental gateway confirmation (PD-06, PD-10).
 */
export class SyntheticApplicantVerificationProvider
  implements IApplicantVerificationProvider
{
  private readonly challenges: IApplicantVerificationChallengeRepository;
  private readonly ttlMs: number;
  private readonly maxAttempts: number;
  private readonly isAllowedInCurrentEnv: boolean;

  constructor(
    challenges: IApplicantVerificationChallengeRepository,
    isAllowedInCurrentEnv: boolean,
    ttlMs: number = 5 * 60 * 1000,
    maxAttempts: number = 3
  ) {
    this.challenges = challenges;
    this.isAllowedInCurrentEnv = isAllowedInCurrentEnv;
    this.ttlMs = ttlMs;
    this.maxAttempts = maxAttempts;
  }

  async issueChallenge(
    rawApplicationNumber: string,
    nowMs: number = Date.now()
  ): Promise<{
    challengeId: string;
    syntheticTestOtp: string;
    expiresAtMs: number;
  }> {
    if (!this.isAllowedInCurrentEnv) {
      throw new BackendError({
        code: "UNRESOLVED_MANDATORY_POLICY",
        httpStatus: 503,
        messageEn:
          "Applicant OTP verification provider is unavailable pending departmental gateway confirmation.",
        messageMr: "अर्जदार ओटीपी पडताळणी सेवा अद्याप विभागीय मंजुरीसाठी प्रलंबित आहे.",
      });
    }

    const normalized = normalizeApplicationReferenceInput(rawApplicationNumber);
    if (!normalized) {
      throw new BackendError({
        code: "INVALID_APPLICATION_REFERENCE",
        messageEn: "Application reference number is required.",
        messageMr: "अर्ज संदर्भ क्रमांक आवश्यक आहे.",
      });
    }

    const challengeId = `otp-${randomUUID()}`;
    const syntheticTestOtp = String(randomInt(100000, 999999));
    const expiresAtMs = nowMs + this.ttlMs;

    const record: ApplicantVerificationChallenge = {
      challengeId,
      applicationNumber: normalized,
      channel: "SYNTHETIC_OTP_TEST",
      otpDigestSha256: digestOtp(syntheticTestOtp, challengeId),
      expiresAtMs,
      attemptsRemaining: this.maxAttempts,
      consumed: false,
      createdAtIso: new Date(nowMs).toISOString(),
    };

    await this.challenges.save(record);

    return {
      challengeId,
      syntheticTestOtp,
      expiresAtMs,
    };
  }

  async verifyChallenge(
    challengeId: string,
    rawApplicationNumber: string,
    otpCode: string,
    nowMs: number = Date.now()
  ): Promise<TrackingAuthorizationContext> {
    if (!this.isAllowedInCurrentEnv) {
      throw new BackendError({
        code: "UNAUTHORIZED_OPERATION",
        httpStatus: 403,
        messageEn: "Synthetic verification is disabled in this environment.",
        messageMr: "या वातावरणात प्रायोगिक पडताळणी बंद आहे.",
      });
    }

    const normalizedRef = normalizeApplicationReferenceInput(rawApplicationNumber);
    const challenge = await this.challenges.findById(challengeId);

    if (!challenge || challenge.applicationNumber !== normalizedRef) {
      throw new BackendError({
        code: "UNAUTHORIZED_OPERATION",
        httpStatus: 403,
        messageEn: "Verification challenge is invalid or bound to a different application.",
        messageMr: "पडताळणी आव्हान अवैध आहे किंवा वेगळ्या अर्जाशी संबंधित आहे.",
      });
    }

    if (challenge.consumed) {
      throw new BackendError({
        code: "UNAUTHORIZED_OPERATION",
        httpStatus: 403,
        messageEn: "Verification code has already been used.",
        messageMr: "हा पडताळणी कोड आधीच वापरला गेला आहे.",
      });
    }

    if (nowMs > challenge.expiresAtMs) {
      throw new BackendError({
        code: "UNAUTHORIZED_OPERATION",
        httpStatus: 403,
        messageEn: "Verification challenge has expired.",
        messageMr: "पडताळणी कोडची मुदत संपली आहे.",
      });
    }

    if (challenge.attemptsRemaining <= 0) {
      throw new BackendError({
        code: "UNAUTHORIZED_OPERATION",
        httpStatus: 429,
        messageEn: "Maximum verification attempts exceeded.",
        messageMr: "कमाल पडताळणी प्रयत्न संख्या ओलांडली आहे.",
      });
    }

    const expectedBuf = Buffer.from(challenge.otpDigestSha256, "hex");
    const providedBuf = Buffer.from(
      digestOtp(otpCode.trim(), challenge.challengeId),
      "hex"
    );
    const matches =
      expectedBuf.length === providedBuf.length &&
      timingSafeEqual(expectedBuf, providedBuf);

    if (!matches) {
      await this.challenges.update({
        ...challenge,
        attemptsRemaining: challenge.attemptsRemaining - 1,
      });
      throw new BackendError({
        code: "UNAUTHORIZED_OPERATION",
        httpStatus: 401,
        messageEn: "Invalid verification code.",
        messageMr: "अवैध पडताळणी कोड.",
      });
    }

    await this.challenges.update({
      ...challenge,
      consumed: true,
    });

    return {
      verifiedBy: "SYNTHETIC_TEST_VERIFIED",
      verifiedReference: normalizedRef,
      isSyntheticTestContext: true,
    };
  }
}
