import { PRODUCTION_DEFAULT_POLICY } from "@/config/backend-policy.config";
import { apiError, apiSuccess } from "@/lib/backend/api-response";
import { createBackendContainer } from "@/modules/backend-container";
import { createInMemoryBackendRepositories } from "@/repositories/in-memory/in-memory-store";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const container = createBackendContainer(
      createInMemoryBackendRepositories(),
      PRODUCTION_DEFAULT_POLICY
    );
    const course = await container.courses.resolveCourse(slug);
    const registration = await container.courses.getRegistrationStatus(
      course.slug
    );
    return apiSuccess({
      course,
      registration,
    });
  } catch (error) {
    return apiError(error);
  }
}
