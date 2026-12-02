import { PRODUCTION_DEFAULT_POLICY } from "@/config/backend-policy.config";
import { apiError, apiSuccess } from "@/lib/backend/api-response";
import { createBackendContainer } from "@/modules/backend-container";
import { createInMemoryBackendRepositories } from "@/repositories/in-memory/in-memory-store";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      reference?: unknown;
    } | null;
    const reference = typeof body?.reference === "string" ? body.reference : "";
    const container = createBackendContainer(
      createInMemoryBackendRepositories(),
      PRODUCTION_DEFAULT_POLICY
    );

    const view = await container.tracking.trackApplication(reference, {
      verifiedBy: "UNVERIFIED",
      isSyntheticTestContext: false,
    });
    return apiSuccess(view);
  } catch (error) {
    return apiError(error);
  }
}
