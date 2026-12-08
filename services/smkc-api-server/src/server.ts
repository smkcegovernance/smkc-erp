import { createServer } from "node:http";
import { loadApiServerConfig } from "./config/env.ts";
import { OraclePoolManager } from "./db/oracle-pool.ts";
import { createApiRequestHandler } from "./http/router.ts";
import { OracleApiRepositories } from "./repositories/oracle/oracle-repositories.ts";
import { SmkcApiServices } from "./services/api-services.ts";

async function main() {
  const config = loadApiServerConfig();
  const pool = new OraclePoolManager(config.oracle);
  if (config.oracle.configured) {
    await pool.initialize();
  }

  const repos = new OracleApiRepositories(pool);
  const services = new SmkcApiServices({
    repos,
    allowSyntheticAuth: config.allowSyntheticTestMode,
  });

  const handler = createApiRequestHandler({
    config,
    services,
    checkDatabaseHealth: () => pool.checkHealth(),
  });

  const server = createServer(handler);
  server.listen(config.port, "127.0.0.1", () => {
    process.stdout.write(
      `SMKC e-Participation External API Server listening on http://127.0.0.1:${config.port} (oracleConfigured=${config.oracle.configured})\n`
    );
  });

  const shutdown = async () => {
    server.close();
    await pool.close();
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main().catch((err) => {
  process.stderr.write(`Fatal API server startup error: ${String(err)}\n`);
  process.exit(1);
});
