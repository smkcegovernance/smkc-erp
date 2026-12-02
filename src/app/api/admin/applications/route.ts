import { DEFAULT_PROGRAMME_CODE } from "@/config/programme.config";
import { getAdminPortalDataset } from "@/lib/admin/admin-portal-data";
import { requireAuthenticatedAdminApi } from "@/lib/auth/server-auth";
import { apiError, apiSuccess } from "@/lib/backend/api-response";

export async function GET(request: Request) {
  try {
    await requireAuthenticatedAdminApi({
      request,
      permission: "applications:view",
      departmentCode: "WCD",
      programmeCode: DEFAULT_PROGRAMME_CODE,
    });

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
