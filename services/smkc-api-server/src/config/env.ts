export interface ApiServerConfig {
  port: number;
  environment: "development" | "test" | "production";
  allowedPortalOrigins: readonly string[];
  oracle: {
    configured: boolean;
    user: string;
    password: string;
    host: string;
    port: number;
    serviceName: string;
    poolMin: number;
    poolMax: number;
    poolTimeoutSeconds: number;
    callTimeoutMs: number;
  };
  sessionSecret: string;
  privateDocumentStorageDir: string;
  maxDocumentBytes: number;
  allowSyntheticTestMode: boolean;
}

export function loadApiServerConfig(
  env: Record<string, string | undefined> = process.env
): ApiServerConfig {
  const rawEnv = env.API_ENVIRONMENT ?? env.NODE_ENV ?? "development";
  const environment: ApiServerConfig["environment"] =
    rawEnv === "production"
      ? "production"
      : rawEnv === "test"
        ? "test"
        : "development";

  const port = Number(env.API_PORT ?? "4000");
  const allowedPortalOrigins = (env.ALLOWED_PORTAL_ORIGINS ?? "http://localhost:3000")
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && s !== "*");

  const oracleUser = (env.ORACLE_USER ?? "").trim();
  const oraclePassword = env.ORACLE_PASSWORD ?? "";
  const oracleHost = (env.ORACLE_HOST ?? "").trim();
  const oraclePort = Number(env.ORACLE_PORT ?? "1521");
  const oracleServiceName = (env.ORACLE_SERVICE_NAME ?? "").trim();

  const oracleConfigured = Boolean(
    oracleUser && oraclePassword && oracleHost && oracleServiceName
  );

  const privateDocumentStorageDir =
    (env.PRIVATE_DOCUMENT_STORAGE_DIR ?? "./storage/private-documents").trim();
  if (privateDocumentStorageDir.includes("public")) {
    throw new Error(
      "PRIVATE_DOCUMENT_STORAGE_DIR must not reside inside a public web directory."
    );
  }

  return {
    port: Number.isFinite(port) && port > 0 ? port : 4000,
    environment,
    allowedPortalOrigins,
    oracle: {
      configured: oracleConfigured,
      user: oracleUser,
      password: oraclePassword,
      host: oracleHost,
      port: Number.isFinite(oraclePort) && oraclePort > 0 ? oraclePort : 1521,
      serviceName: oracleServiceName,
      poolMin: Math.max(1, Number(env.ORACLE_POOL_MIN ?? "2") || 2),
      poolMax: Math.max(2, Number(env.ORACLE_POOL_MAX ?? "10") || 10),
      poolTimeoutSeconds: Math.max(
        1,
        Number(env.ORACLE_POOL_TIMEOUT_SECONDS ?? "10") || 10
      ),
      callTimeoutMs: Math.max(
        1000,
        Number(env.ORACLE_CALL_TIMEOUT_MS ?? "10000") || 10000
      ),
    },
    sessionSecret: (env.API_SESSION_SECRET ?? "").trim(),
    privateDocumentStorageDir,
    maxDocumentBytes: Math.max(
      1024,
      Number(env.MAX_DOCUMENT_BYTES ?? String(2 * 1024 * 1024)) || 2 * 1024 * 1024
    ),
    allowSyntheticTestMode:
      environment !== "production" && env.ALLOW_SYNTHETIC_TEST_MODE === "true",
  };
}
