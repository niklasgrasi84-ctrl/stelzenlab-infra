import { randomUUID } from "node:crypto";
import { logger } from "../../logging/logger.js";
import { redactSensitive } from "../../logging/redact.js";
import { integrationAvailability } from "../../config/env.js";
import { getSupabaseAdminClient } from "../../integrations/supabase/client.js";
import type { AuditAction, AuditEvent } from "../../types/audit.js";

const auditLog = logger.child({ stream: "audit" });

/**
 * Bounded in-memory store, mirroring logging/security-logger.ts. This
 * is NOT the durability story (that's the `audit` log stream + the
 * future `audit_logs` Supabase table below) — it exists so routes/tests
 * can read back recent events without a database.
 */
const RING_BUFFER_SIZE = 1000;
const recentEvents: AuditEvent[] = [];

export interface RecordAuditInput {
  organizationId: string;
  userId: string;
  action: AuditAction;
  resourceType: string;
  resourceId?: string;
  metadata?: Record<string, unknown>;
  success: boolean;
}

export async function recordAudit(input: RecordAuditInput): Promise<AuditEvent> {
  const event: AuditEvent = {
    id: randomUUID(),
    timestamp: new Date().toISOString(),
    organizationId: input.organizationId,
    userId: input.userId,
    action: input.action,
    resourceType: input.resourceType,
    resourceId: input.resourceId,
    metadata: input.metadata ? redactSensitive(input.metadata) : undefined,
    success: input.success,
  };

  recentEvents.push(event);
  if (recentEvents.length > RING_BUFFER_SIZE) recentEvents.shift();

  auditLog.info(event, `audit:${event.action}`);

  // Once Supabase is connected, persist durably too. Never blocks the
  // request on this — audit delivery failure must not fail the action
  // it's describing (logged, not thrown).
  if (integrationAvailability.supabase) {
    const admin = getSupabaseAdminClient();
    if (admin) {
      const { error } = await admin.from("audit_logs").insert({
        id: event.id,
        created_at: event.timestamp,
        organization_id: event.organizationId,
        user_id: event.userId,
        action: event.action,
        resource_type: event.resourceType,
        resource_id: event.resourceId ?? null,
        metadata: event.metadata ?? null,
        success: event.success,
      });
      if (error) {
        auditLog.error({ err: error }, "failed to persist audit event to Supabase");
      }
    }
  }

  return event;
}

export function getRecentAuditEvents(organizationId: string, limit = 50): AuditEvent[] {
  return recentEvents.filter((e) => e.organizationId === organizationId).slice(-limit);
}
