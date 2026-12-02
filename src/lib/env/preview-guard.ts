/**
 * Server-side development-only preview guard for the Phase 1.4 dynamic application form.
 *
 * Security & Scope Rule:
 * - Never authorize form preview access via client state, URL query parameters, or cookies.
 * - Real public applications remain disabled outside explicit local development until backend
 *   persistence, security controls, and SMKC departmental confirmation are complete.
 */
export interface PreviewGuardInputs {
  nodeEnv?: string | undefined;
  disableFlag?: string | undefined;
}

export function isDevelopmentFormPreviewEnabled(
  inputs: PreviewGuardInputs = {
    nodeEnv: process.env.NODE_ENV,
    disableFlag: process.env.SMKC_DISABLE_FORM_PREVIEW,
  }
): boolean {
  if (inputs.nodeEnv !== "development") {
    return false;
  }

  if (inputs.disableFlag === "true") {
    return false;
  }

  return true;
}
