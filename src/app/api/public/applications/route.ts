import { PRODUCTION_DEFAULT_POLICY } from "@/config/backend-policy.config";
import { apiError, apiSuccess } from "@/lib/backend/api-response";
import { createBackendContainer } from "@/modules/backend-container";
import { createInMemoryBackendRepositories } from "@/repositories/in-memory/in-memory-store";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const container = createBackendContainer(
      createInMemoryBackendRepositories(),
      PRODUCTION_DEFAULT_POLICY
    );
    const result = await container.applicationProcessing.submitApplication(body);
    return apiSuccess(result, 201);
  } catch (error) {
    return apiError(error);
  }
}
