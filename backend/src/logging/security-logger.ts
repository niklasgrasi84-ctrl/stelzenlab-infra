import { randomUUID } from "node:crypto";
import { logger } from "./logger.js";
import { redactSensitive } from "./redact.js";
import type { SecurityEvent, SecurityEventType } from "../types/audit.js";

const securityLog = logger.child({ stream: "security" });

/**
 * Bounded in-memory ring buffer of recent security events. Not a
 * durability guarantee (that's what the `security` log stream is for —
 * ship it to your log aggregator) — this exists so tests and an
 * operator-facing debug view can assert "was this event recorded"
 * without parsing log output.
 */
const RING_BUFFER_SIZE = 500;
const recentEvents: SecurityEvent[] = [];

export function recordSecurityEvent(
  type: SecurityEventType,
  details: { organizationId?: string; userId?: string; route?: string; metadata?: Record<string, unknown> } = {}
): SecurityEvent {
  const event: SecurityEvent = {
    id: randomUUID(),
    timestamp: new Date().toISOString(),
    type,
    organizationId: details.organizationId,
    userId: details.userId,
    route: details.route,
    metadata: details.metadata ? redactSensitive(details.metadata) : undefined,
  };

  recentEvents.push(event);
  if (recentEvents.length > RING_BUFFER_SIZE) recentEvents.shift();

  securityLog.warn(event, `security_event:${type}`);
  return event;
}

export function getRecentSecurityEvents(limit = 50): SecurityEvent[] {
  return recentEvents.slice(-limit);
}
