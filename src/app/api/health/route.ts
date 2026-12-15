import { NextResponse } from "next/server";
import { APP_CONFIG } from "@/config/app.config";
import { getOraclePlaceholderStatus } from "@/lib/db/oracle.placeholder";
import { getPortalDataMode, getPortalApiConfig } from "@/lib/api/config";

export async function GET() {
  const oracleStatus = getOraclePlaceholderStatus();
  const dataMode = getPortalDataMode();
  const apiConfig = getPortalApiConfig();

  return NextResponse.json({
    status: "initialized",
    application: APP_CONFIG.projectName,
    phase: APP_CONFIG.currentPhase,
    databaseConnected: oracleStatus.connected,
    dataMode,
    externalApiConfigured:
      dataMode === "external-api" &&
      apiConfig.externalApiBaseUrl.startsWith("https://"),
    externalApiBaseUrlConfigured: Boolean(apiConfig.externalApiBaseUrl),
    portalClientIdConfigured: Boolean(apiConfig.portalClientId),
    portalClientSecretConfigured: Boolean(apiConfig.portalClientSecret),
  });
}
