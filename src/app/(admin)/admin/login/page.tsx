import Link from "next/link";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { AdminLoginShell } from "@/components/admin/AdminLoginShell";
import { Button } from "@/components/common/Button";
import { Alert, StatusBadge } from "@/components/common/Feedback";
import {
  FormField,
  PasswordInput,
  TextInput,
} from "@/components/common/FormControls";
import { LanguageSwitcher } from "@/components/common/LanguageSwitcher";
import ui from "@/components/common/ui.module.css";
import { getPortalDataMode } from "@/lib/api/config";
import { isDevelopmentFormPreviewEnabled } from "@/lib/env/preview-guard";
import { getServerLocaleContext } from "@/lib/i18n/server-locale";

export const dynamic = "force-dynamic";

interface AdminLoginPageProps {
  searchParams: Promise<{
    lang?: string | string[];
    sessionExpired?: string | string[];
  }>;
}

export default async function AdminLoginPage({
  searchParams,
}: AdminLoginPageProps) {
  const resolvedSearchParams = await searchParams;
  const { locale, dict } = await getServerLocaleContext(
    resolvedSearchParams.lang
  );
  const dataMode = getPortalDataMode();
  const isExternalApiMode = dataMode === "external-api";
  const previewEnabled = isDevelopmentFormPreviewEnabled();
  const sessionExpired =
    resolvedSearchParams.sessionExpired === "1" ||
    (Array.isArray(resolvedSearchParams.sessionExpired) &&
      resolvedSearchParams.sessionExpired[0] === "1");

  return (
    <main lang={locale}>
      <AdminLoginShell
        organizationName={dict.organization.name}
        portalTitle={dict.adminPortal.portalTitle}
        logoAlt={dict.accessibility.logoAlt}
        languageSwitcherSlot={
          <LanguageSwitcher
            currentLocale={locale}
            ariaLabel={dict.languageSwitch.ariaLabel}
            englishLabel={dict.languageSwitch.english}
            marathiLabel={dict.languageSwitch.marathi}
            variant="erp"
          />
        }
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "0.5rem",
            flexWrap: "wrap",
          }}
        >
          <span
            style={{
              fontSize: "0.875rem",
              fontWeight: 700,
              color: "var(--smkc-text-primary)",
            }}
          >
            {dict.adminPortal.loginSectionHeading}
          </span>
          <StatusBadge
            variant={
              isExternalApiMode ? "open" : previewEnabled ? "pending" : "closed"
            }
          >
            {isExternalApiMode
              ? dict.portalApi.authenticatedSessionBadge
              : previewEnabled
                ? dict.adminPortal.authPendingBadge
                : dict.adminPortal.unavailableBadge}
          </StatusBadge>
        </div>

        <Alert variant="info">{dict.adminPortal.authorizedPersonnelNotice}</Alert>

        {isExternalApiMode && sessionExpired ? (
          <Alert variant="warning">{dict.portalApi.sessionExpiredNotice}</Alert>
        ) : null}

        {isExternalApiMode ? (
          <AdminLoginForm
            locale={locale}
            userIdLabel={dict.adminPortal.userIdLabel}
            userIdPlaceholder={dict.adminPortal.userIdPlaceholder}
            passwordLabel={dict.adminPortal.passwordLabel}
            passwordPlaceholder={dict.adminPortal.passwordPlaceholder}
            signInLabel={dict.portalApi.signInActiveButton}
            authErrorFallback={
              locale === "mr"
                ? "अवैध युजर आयडी किंवा पासवर्ड."
                : "Invalid User ID or password."
            }
            loginEndpoint="/api/bff/auth/login"
          />
        ) : previewEnabled ? (
          <AdminLoginForm
            locale={locale}
            userIdLabel={dict.adminPortal.userIdLabel}
            userIdPlaceholder={dict.adminPortal.userIdPlaceholder}
            passwordLabel={dict.adminPortal.passwordLabel}
            passwordPlaceholder={dict.adminPortal.passwordPlaceholder}
            signInLabel={
              locale === "mr"
                ? "लॉग-इन करा (प्रायोगिक चाचणी)"
                : "Sign In (Synthetic Test)"
            }
            authErrorFallback={
              locale === "mr"
                ? "अवैध युजर आयडी किंवा पासवर्ड."
                : "Invalid User ID or password."
            }
          />
        ) : (
          <>
            <FormField
              id="admin-user-id"
              label={dict.adminPortal.userIdLabel}
              hint={dict.adminPortal.disabledCredentialHint}
            >
              <TextInput
                id="admin-user-id"
                name="userId"
                disabled
                aria-disabled="true"
                placeholder={dict.adminPortal.userIdPlaceholder}
                autoComplete="off"
              />
            </FormField>

            <FormField
              id="admin-password"
              label={dict.adminPortal.passwordLabel}
              hint={dict.adminPortal.disabledCredentialHint}
            >
              <PasswordInput
                id="admin-password"
                name="password"
                disabled
                aria-disabled="true"
                placeholder={dict.adminPortal.passwordPlaceholder}
                autoComplete="off"
              />
            </FormField>

            <Button
              variant="primary"
              fullWidth
              disabled
              aria-disabled="true"
            >
              {dict.adminPortal.signInDisabledButton}
            </Button>
          </>
        )}

        {!isExternalApiMode && previewEnabled ? (
          <div
            style={{
              marginTop: "0.5rem",
              padding: "0.875rem",
              borderRadius: "var(--smkc-radius-md)",
              backgroundColor: "var(--smkc-gold-soft-bg)",
              border: "1px solid var(--smkc-gold-accent)",
              display: "flex",
              flexDirection: "column",
              gap: "0.625rem",
            }}
          >
            <strong style={{ fontSize: "0.82rem", color: "var(--smkc-text-primary)" }}>
              {dict.adminPortal.devLoginPreviewTitle}
            </strong>
            <p
              style={{
                margin: 0,
                fontSize: "0.75rem",
                color: "var(--smkc-text-secondary)",
              }}
            >
              {dict.adminPortal.devLoginPreviewBody}
            </p>
            <Link
              href={`/admin/dashboard?lang=${locale}`}
              className={`${ui.btn} ${ui.btnOutline} ${ui.btnFullWidth}`}
            >
              {dict.adminPortal.openDashboardPreviewButton}
            </Link>
          </div>
        ) : !isExternalApiMode ? (
          <Alert variant="warning">
            {dict.adminPortal.loginUnavailableInProdNotice}
          </Alert>
        ) : null}

        <div style={{ textAlign: "center", paddingTop: "0.25rem" }}>
          <Link
            href={`/?lang=${locale}`}
            style={{ fontSize: "0.82rem", fontWeight: 600 }}
          >
            {dict.adminPortal.backToPublicPortalButton}
          </Link>
        </div>
      </AdminLoginShell>
    </main>
  );
}
