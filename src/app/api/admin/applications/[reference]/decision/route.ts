import { isValidDemoReferenceSyntax } from "@/config/application-status.config";
import { DEFAULT_PROGRAMME_CODE } from "@/config/programme.config";
import { requireAuthenticatedAdminApi } from "@/lib/auth/server-auth";
import { apiError, apiSuccess } from "@/lib/backend/api-response";
import { BackendError } from "@/lib/backend/errors";
import { parseStrictJsonBody } from "@/lib/security/csrf";

export async function POST(
  request: Request,
  context: { params: Promise<{ reference: string }> }
) {
  try {
    const body = await parseStrictJsonBody(request);
    const decisionType = body.decision === "REJECTED" ? "REJECTED" : "ACCEPTED";

    const auth = await requireAuthenticatedAdminApi({
      request,
      permission:
        decisionType === "REJECTED"
          ? "applications:reject"
          : "applications:accept",
      departmentCode: "WCD",
      programmeCode: DEFAULT_PROGRAMME_CODE,
      requireCsrf: true,
    });

    const { reference } = await context.params;
    if (!isValidDemoReferenceSyntax(reference)) {
      throw new BackendError({
        code: "INVALID_APPLICATION_REFERENCE",
        messageEn:
          "Only synthetic DEMO-SMKC-YYYY-NNNNNN references are permitted in Phase 3 isolated testing.",
        messageMr:
          "टप्पा ३ चाचणीमध्ये केवळ नमुना DEMO-SMKC-YYYY-NNNNNN क्रमांकच अनुज्ञेय आहेत.",
      });
    }

    return apiSuccess({
      isSyntheticPreview: true,
      reference,
      actorId: auth.actor.actorId,
      persisted: false,
      note: "Durable administrative decision persistence belongs to Phase 4 Oracle Integration.",
    });
  } catch (error) {
    return apiError(error);
  }
}
