import { BackNavigation } from "@/components/common/BackNavigation";
import { Card, CardHeader } from "@/components/common/Card";
import { Alert, StatusBadge } from "@/components/common/Feedback";
import { PageHeading } from "@/components/common/PageHeading";
import type { SupportedLocale, TranslationDictionary } from "@/types/i18n";

interface AdminModulePlaceholderProps {
  moduleKey: "reports" | "users" | "settings";
  locale: SupportedLocale;
  dict: TranslationDictionary;
}

export function AdminModulePlaceholder({
  moduleKey,
  locale,
  dict,
}: AdminModulePlaceholderProps) {
  const moduleContent = dict.adminPortal.placeholders[moduleKey];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--smkc-space-5)" }}>
      <div>
        <BackNavigation
          href="/admin/dashboard"
          fallbackHref="/admin/dashboard"
          label={dict.navigationAids.backToDashboard}
          locale={locale}
        />
      </div>

      <PageHeading
        eyebrow={dict.adminPortal.placeholders.eyebrow}
        title={moduleContent.title}
        subtitle={moduleContent.subtitle}
        actions={<StatusBadge variant="pending">{moduleContent.badge}</StatusBadge>}
      />

      <Card elevated>
        <CardHeader
          title={moduleContent.title}
          badge={<StatusBadge variant="pending">{moduleContent.badge}</StatusBadge>}
        />

        <Alert variant="info">{moduleContent.body}</Alert>

        <h3
          style={{
            margin: "1.25rem 0 0.5rem 0",
            fontSize: "var(--smkc-font-size-sm)",
            color: "var(--smkc-text-primary)",
          }}
        >
          {dict.adminPortal.placeholders.plannedCapabilitiesHeading}
        </h3>
        <ul
          style={{
            margin: 0,
            paddingLeft: "1.25rem",
            display: "flex",
            flexDirection: "column",
            gap: "0.4rem",
            fontSize: "var(--smkc-font-size-sm)",
            color: "var(--smkc-text-secondary)",
          }}
        >
          {moduleContent.capabilities.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        <h3
          style={{
            margin: "1.25rem 0 0.5rem 0",
            fontSize: "var(--smkc-font-size-sm)",
            color: "var(--smkc-text-primary)",
          }}
        >
          {dict.adminPortal.placeholders.dependencyNoteHeading}
        </h3>
        <p
          style={{
            margin: 0,
            fontSize: "var(--smkc-font-size-sm)",
            color: "var(--smkc-text-secondary)",
          }}
        >
          {moduleContent.dependencyNote}
        </p>

        <div style={{ marginTop: "1.25rem" }}>
          <BackNavigation
            href="/admin/dashboard"
            fallbackHref="/admin/dashboard"
            label={dict.adminPortal.placeholders.backToDashboardButton}
            locale={locale}
          />
        </div>
      </Card>
    </div>
  );
}
