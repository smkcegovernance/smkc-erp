import "server-only";
import { BackendError } from "@/lib/backend/errors";
import type {
  IAuditRepository,
  ICapacityRepository,
  ITransactionContext,
} from "@/repositories/interfaces";
import type {
  ActorContext,
  CourseCapacityState,
  DepartmentalPolicyConfig,
} from "@/types/backend";

/**
 * Centralized server-side capacity enforcement service (BR-01 through BR-05).
 *
 * - Each course maintains an independent application limit.
 * - Capacity is measured strictly by successfully committed applications (`receivedCount`).
 * - Reaching `approvedApplicationLimit` permanently closes registration (`isPermanentlyClosed = true`).
 * - Later rejections increment `rejectedCount` and decrement `pendingScrutinyCount`,
 *   but NEVER decrement `receivedCount` or reopen closed registration.
 */
export class CapacityService {
  private readonly capacityRepo: ICapacityRepository;
  private readonly auditRepo: IAuditRepository;
  private readonly policy: DepartmentalPolicyConfig;

  constructor(
    capacityRepo: ICapacityRepository,
    auditRepo: IAuditRepository,
    policy: DepartmentalPolicyConfig
  ) {
    this.capacityRepo = capacityRepo;
    this.auditRepo = auditRepo;
    this.policy = policy;
  }

  async getCourseCapacity(
    courseSlug: string,
    tx?: ITransactionContext
  ): Promise<CourseCapacityState> {
    const cap = await this.capacityRepo.getByCourseSlug(courseSlug, tx);
    if (!cap) {
      throw new BackendError({
        code: "UNKNOWN_COURSE",
        messageEn: `Capacity record not found for course "${courseSlug}".`,
        messageMr: `अभ्यासक्रम "${courseSlug}" साठी क्षमता नोंद उपलब्ध नाही.`,
      });
    }
    return cap;
  }

  async checkAndConsumeSlot(
    courseSlug: string,
    actor: ActorContext,
    correlationId: string,
    tx: ITransactionContext
  ): Promise<CourseCapacityState> {
    if (!this.policy.allowSyntheticCapacitySimulation) {
      throw new BackendError({
        code: "UNRESOLVED_MANDATORY_POLICY",
        messageEn:
          "Final approved course application limits remain pending departmental confirmation.",
        messageMr:
          "अभ्यासक्रमांची अंतिम मंजूर अर्ज मर्यादा अद्याप विभागीय पुष्टीसाठी प्रलंबित आहे.",
      });
    }

    const current = await this.getCourseCapacity(courseSlug, tx);
    if (
      current.isPermanentlyClosed ||
      current.receivedCount >= current.approvedApplicationLimit
    ) {
      throw new BackendError({
        code: "CAPACITY_EXHAUSTED",
        messageEn: `Application limit (${current.approvedApplicationLimit}) for course "${courseSlug}" has been exhausted and registration is permanently closed.`,
        messageMr: `"${courseSlug}" अभ्यासक्रमाची अर्ज मर्यादा (${current.approvedApplicationLimit}) पूर्ण झाल्याने नोंदणी कायमची बंद करण्यात आली आहे.`,
      });
    }

    const nowIso = new Date().toISOString();
    const nextReceived = current.receivedCount + 1;
    const reachedLimit = nextReceived >= current.approvedApplicationLimit;

    const updated: CourseCapacityState = {
      ...current,
      receivedCount: nextReceived,
      pendingScrutinyCount: current.pendingScrutinyCount + 1,
      isPermanentlyClosed: reachedLimit,
      closedAtIso: reachedLimit ? nowIso : null,
      updatedAtIso: nowIso,
    };

    const saved = await this.capacityRepo.save(updated, tx);

    if (reachedLimit) {
      await this.auditRepo.append(
        {
          eventId: `evt-close-${correlationId}`,
          entityType: "COURSE_CAPACITY",
          entityId: current.courseCode,
          actionType: "REGISTRATION_CLOSED",
          previousState: JSON.stringify({
            receivedCount: current.receivedCount,
            isPermanentlyClosed: current.isPermanentlyClosed,
          }),
          newState: JSON.stringify({
            receivedCount: saved.receivedCount,
            isPermanentlyClosed: saved.isPermanentlyClosed,
          }),
          occurredAtIso: nowIso,
          actorId: actor.actorId,
          correlationId,
          remarks: `Course ${current.slug} reached limit ${current.approvedApplicationLimit} and closed permanently.`,
        },
        tx
      );
    }

    return saved;
  }

  async recordDecisionOutcome(
    courseSlug: string,
    decision: "ACCEPTED" | "REJECTED",
    tx: ITransactionContext
  ): Promise<CourseCapacityState> {
    const current = await this.getCourseCapacity(courseSlug, tx);
    const nowIso = new Date().toISOString();

    const updated: CourseCapacityState = {
      ...current,
      acceptedCount:
        decision === "ACCEPTED"
          ? current.acceptedCount + 1
          : current.acceptedCount,
      rejectedCount:
        decision === "REJECTED"
          ? current.rejectedCount + 1
          : current.rejectedCount,
      pendingScrutinyCount: Math.max(0, current.pendingScrutinyCount - 1),
      // BR-03 & BR-04: Never decrement receivedCount or reset isPermanentlyClosed
      receivedCount: current.receivedCount,
      isPermanentlyClosed: current.isPermanentlyClosed,
      updatedAtIso: nowIso,
    };

    return this.capacityRepo.save(updated, tx);
  }
}
