import "server-only";

/**
 * Server-only Oracle Database integration status placeholder.
 *
 * Phase 4A Revised Architecture:
 * - The Next.js portal does NOT connect directly to Oracle Database and does NOT install node-oracledb.
 * - Authoritative Oracle 12c connectivity belongs exclusively to the separate External API Server (Phase 4B).
 * - Never connect directly from browser-accessible client code or expose Oracle credentials in the portal.
 */
export interface OracleConnectionHealth {
  configured: boolean;
  connected: boolean;
  phaseNote: string;
}

export function getOraclePlaceholderStatus(): OracleConnectionHealth {
  return {
    configured: false,
    connected: false,
    phaseNote:
      "Direct Next.js-to-Oracle connectivity is superseded (Phase 4A); Oracle 12c is accessed exclusively by the separate External API Server (Phase 4B).",
  };
}
