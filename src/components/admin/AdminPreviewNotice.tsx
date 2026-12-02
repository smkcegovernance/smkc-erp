import { StatusBadge } from "@/components/common/Feedback";
import type { TranslationDictionary } from "@/types/i18n";
import styles from "./AdminPortal.module.css";

interface AdminPreviewNoticeProps {
  dict: TranslationDictionary;
}

export function AdminPreviewNotice({ dict }: AdminPreviewNoticeProps) {
  return (
    <section
      className={styles.previewBanner}
      aria-labelledby="admin-preview-notice-heading"
      role="region"
    >
      <div className={styles.previewBannerTop}>
        <strong id="admin-preview-notice-heading" style={{ fontSize: "0.95rem" }}>
          {dict.adminPortal.previewNoticeTitle}
        </strong>
        <StatusBadge variant="pending">
          {dict.adminPortal.previewModeBadge}
        </StatusBadge>
      </div>
      <p
        style={{
          margin: 0,
          fontSize: "0.82rem",
          color: "var(--smkc-text-secondary)",
        }}
      >
        {dict.adminPortal.previewNoticeBody}
      </p>
    </section>
  );
}
