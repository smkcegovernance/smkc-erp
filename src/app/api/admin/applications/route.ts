import {
  apiError,
  apiSuccess,
  assertDevelopmentApiPreviewEnabled,
} from "@/lib/backend/api-response";
import { getAdminPortalDataset } from "@/lib/admin/admin-portal-data";
import { DEFAULT_PROGRAMME_CODE } from "@/config/programme.config";

export async function GET() {
  try {
    assertDevelopmentApiPreviewEnabled();
    const dataset = getAdminPortalDataset(DEFAULT_PROGRAMME_CODE);
    return apiSuccess({
      isSyntheticPreview: true,
      totalApplications: dataset.applications.length,
      applications: dataset.applications,
    });
  } catch (error) {
    return apiError(error);
  }
}
