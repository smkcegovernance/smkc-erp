import "server-only";

/**
 * Server-only Oracle Database integration placeholder.
 *
 * Phase 0 restriction:
 * - No Oracle Database driver is installed or connected in this phase.
 * - Never connect directly from browser-accessible client code.
 * - Never connect to any SMKC production database during development.
 * - Actual connection pooling (e.g., node-oracledb) will be configured in Phase 4
 *   after SMKC confirms the Oracle version, network access, and dev/test environment.
 */
export interface OracleConnectionHealth {
  configured: boolean;
  connected: boolean;
  phaseNote: string;
}

export function getOraclePlaceholderStatus(): OracleConnectionHealth {
  return {
    configured: Boolean(process.env.ORACLE_CONNECT_STRING),
    connected: false,
    phaseNote:
      "Oracle database integration is deferred to Phase 4 per approved roadmap.",
  };
}
