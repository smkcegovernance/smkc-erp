export type PortalDataMode = "mock" | "external-api";

export interface PortalApiConfig {
  mode: PortalDataMode;
  externalApiBaseUrl: string;
  timeoutMs: number;
  portalClientId: string;
  portalClientSecret: string;
}

export function getPortalDataMode(
  env: Record<string, string | undefined> = process.env
): PortalDataMode {
  return env.SMKC_PORTAL_DATA_MODE === "external-api" ? "external-api" : "mock";
}

export function getPortalApiConfig(
  env: Record<string, string | undefined> = process.env
): PortalApiConfig {
  const mode = getPortalDataMode(env);
  const rawUrl = (env.EXTERNAL_API_BASE_URL ?? "").trim().replace(/\/+$/, "");
  const rawTimeout = Number(env.EXTERNAL_API_TIMEOUT_MS ?? "8000");

  return {
    mode,
    externalApiBaseUrl: rawUrl,
    timeoutMs:
      Number.isFinite(rawTimeout) && rawTimeout >= 500 ? rawTimeout : 8000,
    portalClientId: (env.EXTERNAL_API_PORTAL_CLIENT_ID ?? "").trim(),
    portalClientSecret: (env.EXTERNAL_API_PORTAL_CLIENT_SECRET ?? "").trim(),
  };
}
