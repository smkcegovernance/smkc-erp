import "server-only";
import type { IAuditRepository, ITransactionContext } from "@/repositories/interfaces";
import type { ActorContext, AuditActionType, AuditEventRecord } from "@/types/backend";

export interface RecordAuditInput {
  entityType: AuditEventRecord["entityType"];
  entityId: string;
  actionType: AuditActionType;
  previousState: string | null;
  newState: string;
  actor: ActorContext;
  correlationId: string;
  remarks?: string | null;
  occurredAtIso?: string;
}

/**
 * Append-only audit event service.
 *
 * Never stores passwords, Aadhaar numbers, bank account numbers, or raw document payloads.
 * Durable/tamper-evident Oracle audit persistence is deferred to Phase 4.
 */
export class AuditService {
  private seq = 0;
  private readonly auditRepo: IAuditRepository;

  constructor(auditRepo: IAuditRepository) {
    this.auditRepo = auditRepo;
  }

  async recordEvent(
    input: RecordAuditInput,
    tx: ITransactionContext
  ): Promise<AuditEventRecord> {
    this.seq += 1;
    const event: AuditEventRecord = {
      eventId: `audit-${tx.transactionId}-${this.seq}`,
      entityType: input.entityType,
      entityId: input.entityId,
      actionType: input.actionType,
      previousState: input.previousState,
      newState: input.newState,
      occurredAtIso: input.occurredAtIso ?? new Date().toISOString(),
      actorId: input.actor.actorId,
      correlationId: input.correlationId,
      remarks: input.remarks ?? null,
    };

    return this.auditRepo.append(event, tx);
  }

  async listEventsForEntity(entityId: string): Promise<readonly AuditEventRecord[]> {
    return this.auditRepo.listByEntity(entityId);
  }

  async listAllEvents(): Promise<readonly AuditEventRecord[]> {
    return this.auditRepo.listAll();
  }
}
