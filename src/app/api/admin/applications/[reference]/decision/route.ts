import { isValidDemoReferenceSyntax } from "@/config/application-status.config";
import {
  apiError,
  apiSuccess,
  assertDevelopmentApiPreviewEnabled,
} from "@/lib/backend/api-response";
import { BackendError } from "@/lib/backend/errors";

export async function POST(
  request: Request,
  context: { params: Promise<{ reference: string }> }
) {
  try {
    assertDevelopmentApiPreviewEnabled();
    const { reference } = await context.params;
    if (!isValidDemoReferenceSyntax(reference)) {
      throw new BackendError({
        code: "INVALID_APPLICATION_REFERENCE",
        messageEn:
          "Only synthetic DEMO-SMKC-YYYY-NNNNNN references are permitted in Phase 2 development preview.",
        messageMr:
          "टप्पा २ विकास प्रात्यक्षिकात केवळ नमुना DEMO-SMKC-YYYY-NNNNNN क्रमांकच अनुज्ञेय आहेत.",
      });
    }

    await request.json().catch(() => null);
    return apiSuccess({
      isSyntheticPreview: true,
      reference,
      persisted: false,
      note: "Administrative decision persistence is deferred until Phase 3 authentication and Phase 4 Oracle integration.",
    });
  } catch (error) {
    return apiError(error);
  }
}
