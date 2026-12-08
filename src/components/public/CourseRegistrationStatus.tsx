import Link from "next/link";
import { Button } from "@/components/common/Button";
import { Card, CardHeader } from "@/components/common/Card";
import { Alert, StatusBadge } from "@/components/common/Feedback";
import ui from "@/components/common/ui.module.css";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";
import styles from "./CourseDetail.module.css";

interface CourseRegistrationStatusProps {
  courseSlug: string;
  previewEnabled: boolean;
  locale: SupportedLocale;
  dict: TranslationDictionary;
  availability?: {
    isOpen: boolean;
    reasonCode: "OPEN" | "NOT_YET_OPEN" | "CAPACITY_EXHAUSTED";
  };
}

export function CourseRegistrationStatus({
  courseSlug,
  previewEnabled,
  locale,
  dict,
  availability,
}: CourseRegistrationStatusProps) {
  const isOpen = availability?.isOpen === true;
  const isCapacityExhausted =
    availability?.reasonCode === "CAPACITY_EXHAUSTED";

  const badgeVariant = isOpen
    ? "open"
    : isCapacityExhausted
      ? "closed"
      : "pending";
  const badgeLabel = isOpen
    ? locale === "mr"
      ? "नोंदणी सुरू आहे"
      : "Registration Open"
    : isCapacityExhausted
      ? locale === "mr"
        ? "जागा पूर्ण झाल्या आहेत"
        : "Capacity Exhausted"
      : dict.homepage.registrationStatusBadge;

  return (
    <Card elevated>
      <CardHeader
        title={dict.courseDetail.registrationSectionTitle}
        badge={<StatusBadge variant={badgeVariant}>{badgeLabel}</StatusBadge>}
      />

      {!isOpen ? (
        <Alert variant={isCapacityExhausted ? "warning" : "info"}>
          {isCapacityExhausted
            ? locale === "mr"
              ? "या अभ्यासक्रमाची मंजूर अर्ज मर्यादा पूर्ण झाली आहे."
              : "The approved application limit for this course has been reached."
            : dict.courseDetail.registrationExplanation}
        </Alert>
      ) : null}

      {!isOpen && previewEnabled ? (
        <div style={{ marginTop: "1rem" }}>
          <Alert variant="warning">{dict.courseDetail.devPreviewNotice}</Alert>
        </div>
      ) : null}

      <div className={styles.actionBar}>
        {isOpen ? (
          <Link
            href={`/apply/${courseSlug}?lang=${locale}`}
            className={`${ui.btn} ${ui.btnPrimary}`}
          >
            {locale === "mr" ? "अर्ज करा" : "Apply Now"}
          </Link>
        ) : (
          <Button variant="primary" disabled aria-disabled="true">
            {dict.courseDetail.applyNowDisabledLabel}
          </Button>
        )}

        {!isOpen && previewEnabled ? (
          <Link
            href={`/apply/${courseSlug}?lang=${locale}`}
            className={`${ui.btn} ${ui.btnOutline}`}
          >
            {dict.courseDetail.devPreviewButton}
          </Link>
        ) : null}

        <Link
          href={`/apply?lang=${locale}`}
          className={`${ui.btn} ${ui.btnOutline}`}
        >
          {dict.courseDetail.backToAllCourses}
        </Link>

        <Link
          href={`/?lang=${locale}`}
          className={`${ui.btn} ${ui.btnSecondary}`}
        >
          {dict.courseDetail.backToHomepage}
        </Link>
      </div>
    </Card>
  );
}
