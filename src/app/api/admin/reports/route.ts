import { DEFAULT_PROGRAMME_CODE } from "@/config/programme.config";
import { getAdminPortalDataset } from "@/lib/admin/admin-portal-data";
import { requireAuthenticatedAdminApi } from "@/lib/auth/server-auth";
import { apiError, apiSuccess } from "@/lib/backend/api-response";

export async function GET(request: Request) {
  try {
    await requireAuthenticatedAdminApi({
      request,
      permission: "reports:view",
      departmentCode: "WCD",
      programmeCode: DEFAULT_PROGRAMME_CODE,
    });

    const dataset = getAdminPortalDataset(DEFAULT_PROGRAMME_CODE);
    return apiSuccess({
      isSyntheticPreview: true,
      metrics: dataset.metrics,
      courseStats: dataset.courseStats,
      programmeSummaries: dataset.programmeSummaries,
    });
  } catch (error) {
    return apiError(error);
  }
}
