import {
  assertExternalApiMode,
  assertSameOrigin,
  bffJsonError,
  bffJsonSuccess,
  extractCorrelationId,
} from "@/lib/api/bff-helpers";
import { uploadExternalApplicationDocument } from "@/lib/api/public-api";

export async function POST(request: Request) {
  const correlationId = extractCorrelationId(request);
  try {
    assertExternalApiMode(correlationId);
    assertSameOrigin(request, correlationId);
    const result = await uploadExternalApplicationDocument(
      await request.formData(),
      correlationId
    );
    return bffJsonSuccess(result.data, result.correlationId, 201);
  } catch (err) {
    return bffJsonError(err, correlationId);
  }
}
