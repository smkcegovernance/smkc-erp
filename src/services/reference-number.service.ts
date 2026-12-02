import "server-only";
import { APPLICATION_REFERENCE_CONFIG } from "@/config/application-status.config";
import { BackendError } from "@/lib/backend/errors";
import type {
  IReferenceSequenceRepository,
  ITransactionContext,
} from "@/repositories/interfaces";
import type { DepartmentalPolicyConfig } from "@/types/backend";

/**
 * Server-side application reference number allocator.
 *
 * - In Phase 2 synthetic test mode, allocates sequential `DEMO-SMKC-{YEAR}-{SEQUENCE}`
 *   identifiers inside an active transaction boundary.
 * - Production numbering (`SMKC-{PROGRAMME_CODE}-{YEAR}-{SEQUENCE}`) remains
 *   pending departmental sign-off and Oracle sequence integration (Phase 4) and
 *   fails closed if invoked under production policy.
 */
export class ReferenceNumberService {
  private readonly sequences: IReferenceSequenceRepository;
  private readonly policy: DepartmentalPolicyConfig;

  constructor(
    sequences: IReferenceSequenceRepository,
    policy: DepartmentalPolicyConfig
  ) {
    this.sequences = sequences;
    this.policy = policy;
  }

  async allocateApplicationNumber(
    programmeCode: string,
    year: number,
    tx: ITransactionContext
  ): Promise<string> {
    if (this.policy.referenceNumberMode !== "synthetic_demo_only") {
      throw new BackendError({
        code: "UNRESOLVED_MANDATORY_POLICY",
        messageEn:
          "Production application reference numbering format and Oracle sequence integration remain pending departmental confirmation.",
        messageMr:
          "अधिकृत अर्ज क्रमांक रचना व डेटाबेस क्रमसंख्या प्रणाली अद्याप विभागीय मंजुरीसाठी प्रलंबित आहे.",
      });
    }

    const seq = await this.sequences.allocateNextSequence(programmeCode, year, tx);
    const padded = String(seq).padStart(
      APPLICATION_REFERENCE_CONFIG.sequenceDigits,
      "0"
    );

    return `${APPLICATION_REFERENCE_CONFIG.demoPrefix}-SMKC-${year}-${padded}`;
  }
}
