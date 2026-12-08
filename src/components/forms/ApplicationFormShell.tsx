"use client";

import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { Alert } from "@/components/common/Feedback";
import { CourseBreadcrumb } from "@/components/public/CourseBreadcrumb";
import {
  buildCourseApplicationFormDefinition,
  createInitialApplicationFormState,
  createSyntheticDemoState,
} from "@/config/application-form.config";
import type {
  ApplicationFormState,
  MockUploadedAttachment,
  ValidationErrorKey,
} from "@/types/application-form";
import type { CourseDetailViewModel } from "@/types/course";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import { validateStep } from "@/validations/application-form";
import styles from "./ApplicationForm.module.css";
import { ApplicationFormNavigation } from "./ApplicationFormNavigation";
import { ApplicationPreview } from "./ApplicationPreview";
import { ApplicationStepper, type StepDescriptor } from "./ApplicationStepper";
import { CourseEligibilitySection } from "./CourseEligibilitySection";
import { CourseInformationSection } from "./CourseInformationSection";
import { DevelopmentPreviewNotice } from "./DevelopmentPreviewNotice";
import { DocumentRequirementsSection } from "./DocumentRequirementsSection";
import { PersonalInformationSection } from "./PersonalInformationSection";
import { ResidentialInformationSection } from "./ResidentialInformationSection";

interface ApplicationFormShellProps {
  course: CourseDetailViewModel;
  locale: SupportedLocale;
  dict: TranslationDictionary;
  dataMode?: "mock" | "external-api";
}

async function computeMetadataSha256(input: string): Promise<string> {
  if (typeof window !== "undefined" && window.crypto?.subtle) {
    const buf = await window.crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(input)
    );
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  return "0".repeat(64);
}

export function ApplicationFormShell({
  course,
  locale,
  dict,
  dataMode = "mock",
}: ApplicationFormShellProps) {
  const router = useRouter();
  const formDef = useMemo(
    () => buildCourseApplicationFormDefinition(course),
    [course]
  );

  const steps: readonly StepDescriptor[] = [
    { id: "course_info", title: dict.applicationForm.sections.courseInfoShort },
    { id: "personal_info", title: dict.applicationForm.sections.personalInfoShort },
    {
      id: "residential_info",
      title: dict.applicationForm.sections.residentialInfoShort,
    },
    {
      id: "course_eligibility",
      title: dict.applicationForm.sections.courseEligibilityShort,
    },
    {
      id: "document_requirements",
      title: dict.applicationForm.sections.documentRequirementsShort,
    },
    { id: "preview", title: dict.applicationForm.sections.previewShort },
  ];

  // Ephemeral in-memory React state ONLY (no localStorage, sessionStorage, cookies, or URL PII).
  const [formState, setFormState] = useState<ApplicationFormState>(() =>
    createInitialApplicationFormState()
  );
  const [completedSteps, setCompletedSteps] = useState<ReadonlySet<number>>(
    () => new Set<number>()
  );
  const [sectionErrors, setSectionErrors] = useState<
    Record<string, ValidationErrorKey>
  >({});
  const [hasSectionErrorBanner, setHasSectionErrorBanner] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<{
    message: string;
    correlationId?: string;
  } | null>(null);
  const idempotencyKeyRef = useRef<string | null>(null);

  const sectionHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const errorAlertRef = useRef<HTMLDivElement | null>(null);

  function focusHeadingNextFrame() {
    window.requestAnimationFrame(() => {
      sectionHeadingRef.current?.focus();
    });
  }

  function focusErrorBannerNextFrame() {
    window.requestAnimationFrame(() => {
      errorAlertRef.current?.focus();
    });
  }

  function transitionToStep(targetIndex: number) {
    setSectionErrors({});
    setHasSectionErrorBanner(false);
    setFormState((prev) => ({
      ...prev,
      activeStepIndex: Math.max(0, Math.min(steps.length - 1, targetIndex)),
    }));
    focusHeadingNextFrame();
  }

  function handleNext() {
    const activeStep = steps[formState.activeStepIndex];
    if (!activeStep) return;

    const validation = validateStep(
      activeStep.id,
      formState,
      formDef.eligibilityQuestions
    );

    if (!validation.valid) {
      setSectionErrors(validation.fieldErrors);
      setHasSectionErrorBanner(true);
      focusErrorBannerNextFrame();
      return;
    }

    setCompletedSteps((prev) => {
      const next = new Set(prev);
      next.add(formState.activeStepIndex);
      return next;
    });
    transitionToStep(formState.activeStepIndex + 1);
  }

  function handlePrevious() {
    transitionToStep(formState.activeStepIndex - 1);
  }

  function handleStepperJump(targetIndex: number) {
    if (targetIndex <= formState.activeStepIndex) {
      transitionToStep(targetIndex);
      return;
    }

    const currentStep = steps[formState.activeStepIndex];
    if (currentStep) {
      const validation = validateStep(
        currentStep.id,
        formState,
        formDef.eligibilityQuestions
      );
      if (!validation.valid) {
        setSectionErrors(validation.fieldErrors);
        setHasSectionErrorBanner(true);
        focusErrorBannerNextFrame();
        return;
      }
      setCompletedSteps((prev) => {
        const next = new Set(prev);
        next.add(formState.activeStepIndex);
        return next;
      });
    }

    transitionToStep(targetIndex);
  }

  function handleFillDemo() {
    const demoPatch = createSyntheticDemoState(
      course,
      formDef.eligibilityQuestions
    );
    setSectionErrors({});
    setHasSectionErrorBanner(false);
    setFormState((prev) => ({
      ...prev,
      ...demoPatch,
      personal: demoPatch.personal ?? prev.personal,
      residential: demoPatch.residential ?? prev.residential,
      eligibilityResponses:
        demoPatch.eligibilityResponses ?? prev.eligibilityResponses,
    }));
  }

  function handleReset() {
    setSectionErrors({});
    setHasSectionErrorBanner(false);
    setSubmitError(null);
    setCompletedSteps(new Set<number>());
    setFormState(createInitialApplicationFormState());
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      idempotencyKeyRef.current = crypto.randomUUID();
    }
    focusHeadingNextFrame();
  }

  async function handleSubmitApplication() {
    if (isSubmitting || dataMode !== "external-api") {
      return;
    }
    setIsSubmitting(true);
    setSubmitError(null);

    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `smkc-idem-${Date.now()}`;
    }

    try {
      const mappedDocsMap = new Map<
        string,
        {
          docRequirementId: string;
          originalFileName: string;
          contentType: string;
          fileSizeBytes: number;
          sha256Digest: string;
          isApplicable: boolean;
        }
      >();

      for (const [rawDocId, att] of Object.entries(formState.mockAttachments)) {
        if (!att) continue;
        const mappedDocId = rawDocId.includes("residence")
          ? `${course.courseCode}-doc-residence`
          : `${course.courseCode}-doc-identity`;
        if (!mappedDocsMap.has(mappedDocId)) {
          const digest = await computeMetadataSha256(
            `${mappedDocId}:${att.fileName}:${att.mimeType}:${att.sizeBytes}`
          );
          mappedDocsMap.set(mappedDocId, {
            docRequirementId: mappedDocId,
            originalFileName: att.fileName,
            contentType: att.mimeType,
            fileSizeBytes: att.sizeBytes,
            sha256Digest: digest,
            isApplicable: true,
          });
        }
      }

      const attachments = Array.from(mappedDocsMap.values());

      const payload = {
        idempotencyKey: idempotencyKeyRef.current,
        programmeCode: course.programmeCode,
        courseSlug: course.slug,
        applicant: {
          fullName: formState.personal.fullName.trim(),
          genderCode: formState.personal.gender,
          dateOfBirthIso: formState.personal.dateOfBirth,
          mobileNumber: formState.personal.mobileNumber.trim(),
          emailAddress: formState.personal.email.trim() || undefined,
          highestEducationCode: formState.personal.highestEducation,
          addressLine: formState.residential.addressLine.trim(),
          claimedCityCode: formState.residential.city,
          pinCode: formState.residential.pinCode.trim(),
          residenceProofType: formState.residential.residenceProofType,
        },
        eligibilityResponses: formDef.eligibilityQuestions.map((q) => {
          const entry = formState.eligibilityResponses[q.criterionId];
          const raw = entry?.answer;
          const answerCode: "yes" | "no" | "acknowledged" | "not_applicable" =
            raw === "no"
              ? "no"
              : raw === "acknowledged"
                ? "acknowledged"
                : raw === "not_applicable"
                  ? "not_applicable"
                  : "yes";
          return {
            criterionId: `${course.courseCode}-crit-${q.order}`,
            answerCode,
            selectedEducationCode: entry?.selectedEducation || undefined,
          };
        }),
        documents: attachments,
        declarationAccepted: formState.declarationAccepted,
      };

      const res = await fetch("/api/bff/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        ok: boolean;
        data?: { acknowledgement?: { applicationNumber: string } };
        error?: {
          messageEn?: string;
          messageMr?: string;
          correlationId?: string;
        };
      };

      const appNumber = json.data?.acknowledgement?.applicationNumber;
      if (!res.ok || !json.ok || !appNumber) {
        const msg =
          locale === "mr"
            ? (json.error?.messageMr ?? dict.portalApi.serviceUnavailableBody)
            : (json.error?.messageEn ?? dict.portalApi.serviceUnavailableBody);
        setSubmitError({
          message: msg,
          correlationId: json.error?.correlationId,
        });
        setIsSubmitting(false);
        return;
      }

      router.push(
        `/application/success?reference=${encodeURIComponent(appNumber)}&lang=${locale}`
      );
    } catch {
      setSubmitError({
        message: dict.portalApi.serviceUnavailableBody,
      });
      setIsSubmitting(false);
    }
  }

  function handleAttachMock(docId: string, record: MockUploadedAttachment) {
    setFormState((prev) => ({
      ...prev,
      mockAttachments: {
        ...prev.mockAttachments,
        [docId]: record,
      },
    }));
  }

  function handleRemoveMock(docId: string) {
    setFormState((prev) => {
      const nextAttachments = { ...prev.mockAttachments };
      delete nextAttachments[docId];
      return {
        ...prev,
        mockAttachments: nextAttachments,
      };
    });
  }

  const activeStep = steps[formState.activeStepIndex];

  return (
    <div className={styles.formShell}>
      <CourseBreadcrumb
        locale={locale}
        dict={dict}
        courseName={`${course.courseName} — ${dict.applicationForm.breadcrumbSuffix}`}
      />

      <DevelopmentPreviewNotice
        dict={dict}
        onFillDemo={handleFillDemo}
        onReset={handleReset}
      />

      <ApplicationStepper
        steps={steps}
        activeStepIndex={formState.activeStepIndex}
        completedStepIndexes={completedSteps}
        locale={locale}
        dict={dict}
        onSelectStep={handleStepperJump}
      />

      {hasSectionErrorBanner ? (
        <div ref={errorAlertRef} tabIndex={-1}>
          <Alert
            variant="error"
            title={dict.applicationForm.validationSummaryTitle}
          >
            {dict.applicationForm.validationSummaryBody}
          </Alert>
        </div>
      ) : null}

      {activeStep?.id === "course_info" ? (
        <CourseInformationSection
          course={course}
          locale={locale}
          dict={dict}
          headingRef={sectionHeadingRef}
        />
      ) : null}

      {activeStep?.id === "personal_info" ? (
        <PersonalInformationSection
          data={formState.personal}
          errors={sectionErrors}
          locale={locale}
          dict={dict}
          headingRef={sectionHeadingRef}
          onChange={(nextPersonal) =>
            setFormState((prev) => ({ ...prev, personal: nextPersonal }))
          }
        />
      ) : null}

      {activeStep?.id === "residential_info" ? (
        <ResidentialInformationSection
          data={formState.residential}
          errors={sectionErrors}
          locale={locale}
          dict={dict}
          headingRef={sectionHeadingRef}
          onChange={(nextResidential) =>
            setFormState((prev) => ({ ...prev, residential: nextResidential }))
          }
        />
      ) : null}

      {activeStep?.id === "course_eligibility" ? (
        <CourseEligibilitySection
          course={course}
          questions={formDef.eligibilityQuestions}
          responses={formState.eligibilityResponses}
          errors={sectionErrors}
          locale={locale}
          dict={dict}
          headingRef={sectionHeadingRef}
          onChangeResponse={(criterionId, entry) =>
            setFormState((prev) => ({
              ...prev,
              eligibilityResponses: {
                ...prev.eligibilityResponses,
                [criterionId]: entry,
              },
            }))
          }
        />
      ) : null}

      {activeStep?.id === "document_requirements" ? (
        <DocumentRequirementsSection
          course={course}
          declaration={formDef.declaration}
          mockAttachments={formState.mockAttachments}
          declarationAccepted={formState.declarationAccepted}
          errors={sectionErrors}
          locale={locale}
          dict={dict}
          headingRef={sectionHeadingRef}
          onAttachMock={handleAttachMock}
          onRemoveMock={handleRemoveMock}
          onChangeDeclaration={(nextVal) =>
            setFormState((prev) => ({
              ...prev,
              declarationAccepted: nextVal,
            }))
          }
        />
      ) : null}

      {activeStep?.id === "preview" ? (
        <ApplicationPreview
          course={course}
          questions={formDef.eligibilityQuestions}
          state={formState}
          locale={locale}
          dict={dict}
          headingRef={sectionHeadingRef}
          onEditStep={transitionToStep}
          dataMode={dataMode}
        />
      ) : null}

      {submitError ? (
        <Alert variant="error" title={dict.portalApi.serviceUnavailableTitle}>
          <p style={{ margin: 0 }}>{submitError.message}</p>
          {submitError.correlationId ? (
            <p
              style={{
                margin: "0.375rem 0 0",
                fontSize: "0.8125rem",
                fontFamily: "var(--smkc-font-mono, monospace)",
              }}
            >
              {dict.portalApi.correlationIdLabel} {submitError.correlationId}
            </p>
          ) : null}
        </Alert>
      ) : null}

      <ApplicationFormNavigation
        courseSlug={course.slug}
        activeStepIndex={formState.activeStepIndex}
        totalSteps={steps.length}
        locale={locale}
        dict={dict}
        dataMode={dataMode}
        isSubmitting={isSubmitting}
        onPrevious={handlePrevious}
        onNext={handleNext}
        onSubmit={handleSubmitApplication}
        onReset={handleReset}
      />
    </div>
  );
}
