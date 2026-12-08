import { createServer } from "node:http";
import { loadApiServerConfig } from "./config/env.ts";
import { OraclePoolManager } from "./db/oracle-pool.ts";
import { createApiRequestHandler } from "./http/router.ts";
import { hashPasswordArgon2id } from "./lib/security.ts";
import type { IApiRepositories } from "./repositories/interfaces.ts";
import { InMemoryApiRepositories } from "./repositories/memory/in-memory-repositories.ts";
import { OracleApiRepositories } from "./repositories/oracle/oracle-repositories.ts";
import { SmkcApiServices } from "./services/api-services.ts";

async function main() {
  const config = loadApiServerConfig();
  const pool = new OraclePoolManager(config.oracle);
  let repos: IApiRepositories;

  if (config.oracle.configured) {
    await pool.initialize();
    repos = new OracleApiRepositories(pool);
  } else if (config.allowSyntheticTestMode) {
    const memoryRepos = new InMemoryApiRepositories({
      registrationOpen: process.env.SYNTHETIC_DEV_OPEN_REGISTRATION === "true",
    });
    const officerUser = process.env.SYNTHETIC_DEV_OFFICER_USER?.trim();
    const officerPass = process.env.SYNTHETIC_DEV_OFFICER_PASS;
    if (officerUser && officerPass) {
      const passwordHash = await hashPasswordArgon2id(officerPass);
      await memoryRepos.seedAdminUser({
        userId: 901,
        username: officerUser,
        displayNameMr: "विभागीय परीक्षण अधिकारी",
        displayNameEn: "Departmental Test Officer",
        accountStatus: "ACTIVE",
        departmentCode: "WCD",
        passwordHash,
        permissionVersion: 1,
        isSynthetic: true,
        roles: ["DEPARTMENT_ADMIN"],
        effectivePermissions: [
          "dashboard:view",
          "applications:view",
          "applications:view_applicant_details",
          "applications:view_documents",
          "scrutiny:start",
          "scrutiny:verify_eligibility",
          "scrutiny:verify_documents",
          "applications:accept",
          "applications:reject",
          "reports:view",
        ],
        allowedProgrammeCodes: ["SMKC-WCD-SKILL-2026"],
      });
    }
    repos = memoryRepos;
  } else {
    repos = new OracleApiRepositories(pool);
  }

  const services = new SmkcApiServices({
    repos,
    allowSyntheticAuth: config.allowSyntheticTestMode,
  });

  const handler = createApiRequestHandler({
    config,
    services,
    checkDatabaseHealth: async () =>
      config.oracle.configured
        ? pool.checkHealth()
        : config.allowSyntheticTestMode,
  });

  const server = createServer(handler);
  server.listen(config.port, "127.0.0.1", () => {
    process.stdout.write(
      `SMKC e-Participation External API Server listening on http://127.0.0.1:${config.port} (oracleConfigured=${config.oracle.configured}, adapter=${repos.adapterType})\n`
    );
  });

  const shutdown = async () => {
    server.close();
    if (config.oracle.configured) {
      await pool.close();
    }
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main().catch((err) => {
  process.stderr.write(`Fatal API server startup error: ${String(err)}\n`);
  process.exit(1);
});
