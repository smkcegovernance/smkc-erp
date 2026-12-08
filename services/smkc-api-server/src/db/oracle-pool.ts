import oracledb, { type Connection, type Pool } from "oracledb";
import type { ApiServerConfig } from "../config/env.ts";
import { ApiError } from "../lib/errors.ts";

/**
 * Centralized bounded Oracle 12c connection pool manager.
 *
 * - Initializes once per API server process.
 * - Enforces queue timeout, call timeout, and explicit commit/rollback boundaries.
 * - Never exposes Oracle connection strings, credentials, or raw driver errors to callers.
 */
export class OraclePoolManager {
  private readonly config: ApiServerConfig["oracle"];
  private pool: Pool | null = null;

  constructor(config: ApiServerConfig["oracle"]) {
    this.config = config;
    oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;
  }

  isConfigured(): boolean {
    return this.config.configured;
  }

  async initialize(): Promise<void> {
    if (!this.config.configured || this.pool) {
      return;
    }

    this.pool = await oracledb.createPool({
      user: this.config.user,
      password: this.config.password,
      connectString: `${this.config.host}:${this.config.port}/${this.config.serviceName}`,
      poolMin: this.config.poolMin,
      poolMax: this.config.poolMax,
      poolIncrement: 1,
      queueTimeout: this.config.poolTimeoutSeconds * 1000,
    });
  }

  private async acquireConnection(): Promise<Connection> {
    if (!this.config.configured) {
      throw new ApiError({
        code: "DATABASE_UNAVAILABLE",
        messageEn: "Oracle database connection is not configured for this environment.",
        messageMr: "या वातावरणासाठी Oracle डेटाबेस जोडणी अद्याप उपलब्ध नाही.",
      });
    }

    if (!this.pool) {
      await this.initialize();
    }

    if (!this.pool) {
      throw new ApiError({
        code: "DATABASE_UNAVAILABLE",
        messageEn: "Oracle connection pool is unavailable.",
        messageMr: "Oracle कनेक्शन पूल उपलब्ध नाही.",
      });
    }

    const conn = await this.pool.getConnection();
    conn.callTimeout = this.config.callTimeoutMs;
    return conn;
  }

  async withConnection<T>(
    work: (connection: Connection) => Promise<T>
  ): Promise<T> {
    const conn = await this.acquireConnection();
    try {
      return await work(conn);
    } finally {
      await conn.close().catch(() => undefined);
    }
  }

  async withTransaction<T>(
    work: (connection: Connection) => Promise<T>
  ): Promise<T> {
    const conn = await this.acquireConnection();
    try {
      const result = await work(conn);
      await conn.commit();
      return result;
    } catch (err) {
      await conn.rollback().catch(() => undefined);
      throw err;
    } finally {
      await conn.close().catch(() => undefined);
    }
  }

  async checkHealth(): Promise<boolean> {
    if (!this.config.configured) {
      return false;
    }
    try {
      return await this.withConnection(async (conn) => {
        const res = await conn.execute<{ OK: number }>(
          "SELECT 1 AS OK FROM DUAL"
        );
        return Boolean(res.rows?.[0]?.OK === 1);
      });
    } catch {
      return false;
    }
  }

  async close(): Promise<void> {
    if (!this.pool) return;
    const current = this.pool;
    this.pool = null;
    await current.close(5);
  }
}
