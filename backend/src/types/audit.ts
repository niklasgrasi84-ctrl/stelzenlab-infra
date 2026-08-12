export type AuditAction =
  | "LOGIN"
  | "LOGOUT"
  | "CREATE_LEAD"
  | "UPDATE_LEAD"
  | "DELETE_LEAD"
  | "AI_REQUEST"
  | "AI_TOOL_EXECUTION"
  | "AUTOMATION_TRIGGER"
  | "INTEGRATION_ACCESS"
  | "INFRASTRUCTURE_ACTION"
  | "PERMISSION_CHANGE"
  | "USER_CREATED"
  | "USER_UPDATED"
  | "PROJECT_TASK_CREATED";

/** Append-only audit trail entry — business/compliance record of "who did what". Never contains secrets. */
export interface AuditEvent {
  id: string;
  timestamp: string;
  organizationId: string;
  userId: string;
  action: AuditAction;
  resourceType: string;
  resourceId?: string;
  metadata?: Record<string, unknown>;
  success: boolean;
}

export type SecurityEventType =
  | "FAILED_LOGIN"
  | "RATE_LIMIT_TRIGGERED"
  | "UNAUTHORIZED_ACCESS"
  | "INVALID_TOKEN"
  | "SUSPICIOUS_REQUEST"
  | "PERMISSION_DENIED";

/** Separate stream from AuditEvent — security-relevant signals for monitoring/alerting, not a business record. */
export interface SecurityEvent {
  id: string;
  timestamp: string;
  type: SecurityEventType;
  organizationId?: string;
  userId?: string;
  route?: string;
  metadata?: Record<string, unknown>;
}
