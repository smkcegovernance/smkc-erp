import { PRODUCTION_DEFAULT_POLICY } from "@/config/backend-policy.config";
import { DEFAULT_PROGRAMME_CODE } from "@/config/programme.config";
import { apiError, apiSuccess } from "@/lib/backend/api-response";
import { createBackendContainer } from "@/modules/backend-container";
import { createInMemoryBackendRepositories } from "@/repositories/in-memory/in-memory-store";

export async function GET() {
  try {
    const container = createBackendContainer(
      createInMemoryBackendRepositories(),
      PRODUCTION_DEFAULT_POLICY
    );
    const summary = await container.programmes.getProgrammeSummary(
      DEFAULT_PROGRAMME_CODE
    );
    return apiSuccess({
      programmes: [summary],
    });
  } catch (error) {
    return apiError(error);
  }
}
