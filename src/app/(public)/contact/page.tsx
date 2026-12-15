import { ApiServiceUnavailableNotice } from "@/components/common/ApiServiceUnavailableNotice";
import { Card } from "@/components/common/Card";
import { Alert, StatusBadge } from "@/components/common/Feedback";
import { PageHeading } from "@/components/common/PageHeading";
import ui from "@/components/common/ui.module.css";
import { getPortalDataMode } from "@/lib/api/config";
import { PortalApiError } from "@/lib/api/errors";
import { fetchExternalContact } from "@/lib/api/public-api";
import { getServerLocaleContext } from "@/lib/i18n/server-locale";

interface PageProps {
  searchParams: Promise<{ lang?: string | string[] }>;
}

export default async function ContactPlaceholderPage({
  searchParams,
}: PageProps) {
  const { lang } = await searchParams;
  const { locale, dict } = await getServerLocaleContext(lang);

  if (getPortalDataMode() !== "external-api") {
    return (
      <div className={ui.container}>
        <PageHeading
          title={dict.placeholderPages.contactUsTitle}
          subtitle={dict.placeholderPages.contactUsBody}
        />
        <Alert variant="info">{dict.placeholderPages.contactPendingNote}</Alert>
      </div>
    );
  }

  let contact = null;
  let apiErr: PortalApiError | null = null;
  try {
    contact = (await fetchExternalContact()).data;
  } catch (err) {
    apiErr = err instanceof PortalApiError ? err : null;
  }

  if (!contact) {
    return (
      <div className={ui.container}>
        <ApiServiceUnavailableNotice
          locale={locale}
          dict={dict}
          messageEn={apiErr?.messageEn}
          messageMr={apiErr?.messageMr}
          correlationId={apiErr?.correlationId}
        />
      </div>
    );
  }

  return (
    <div className={ui.container} style={{ display: "grid", gap: "1rem" }}>
        <PageHeading
          title={dict.placeholderPages.contactUsTitle}
          subtitle={locale === "mr" ? contact.departmentNameMr : contact.departmentNameEn}
          actions={
            <StatusBadge variant={contact.detailsConfirmed ? "open" : "pending"}>
              {contact.detailsConfirmed
                ? locale === "mr" ? "अधिकृत" : "Confirmed"
                : locale === "mr" ? "मंजुरी प्रलंबित" : "Pending Confirmation"}
            </StatusBadge>
          }
        />
        <Card elevated>
          {!contact.detailsConfirmed ? (
            <Alert variant="info">{dict.placeholderPages.contactPendingNote}</Alert>
          ) : null}
          <dl style={{ display: "grid", gap: "0.75rem" }}>
            <div>
              <dt>{locale === "mr" ? "विभाग" : "Department"}</dt>
              <dd>{locale === "mr" ? contact.departmentNameMr : contact.departmentNameEn}</dd>
            </div>
            <div>
              <dt>{locale === "mr" ? "कार्यालय पत्ता" : "Office Address"}</dt>
              <dd>{(locale === "mr" ? contact.officeAddressMr : contact.officeAddressEn) ?? "—"}</dd>
            </div>
            <div>
              <dt>{locale === "mr" ? "दूरध्वनी" : "Phone"}</dt>
              <dd>{contact.phone ?? "—"}</dd>
            </div>
            <div>
              <dt>{locale === "mr" ? "ई-मेल" : "Email"}</dt>
              <dd>{contact.email ?? "—"}</dd>
            </div>
            <div>
              <dt>{locale === "mr" ? "हेल्पडेस्क वेळ" : "Helpdesk Hours"}</dt>
              <dd>{contact.helpdeskHours ?? "—"}</dd>
            </div>
          </dl>
        </Card>
    </div>
  );
}
