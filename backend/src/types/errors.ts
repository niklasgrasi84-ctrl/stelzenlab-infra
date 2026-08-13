/**
 * Central, stable error codes. The HTTP status + this code + a safe
 * message are the ONLY things that ever reach the client — see
 * middleware/error-handler.ts. Never a stack trace, connection string,
 * internal path, or upstream error body.
 */
export type ErrorCode =
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "VALIDATION_ERROR"
  | "NOT_FOUND"
  | "RATE_LIMITED"
  | "INTEGRATION_NOT_CONFIGURED"
  | "INTEGRATION_UNAVAILABLE"
  | "CRM_ERROR"
  | "AI_ERROR"
  | "AUTOMATION_ERROR"
  | "INFRASTRUCTURE_ERROR"
  | "CONFIRMATION_REQUIRED"
  | "WEBHOOK_INVALID_SIGNATURE"
  | "INTERNAL_ERROR";

const statusByCode: Record<ErrorCode, number> = {
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  VALIDATION_ERROR: 400,
  NOT_FOUND: 404,
  RATE_LIMITED: 429,
  INTEGRATION_NOT_CONFIGURED: 503,
  INTEGRATION_UNAVAILABLE: 502,
  CRM_ERROR: 502,
  AI_ERROR: 502,
  AUTOMATION_ERROR: 502,
  INFRASTRUCTURE_ERROR: 502,
  CONFIRMATION_REQUIRED: 428,
  WEBHOOK_INVALID_SIGNATURE: 401,
  INTERNAL_ERROR: 500,
};

/**
 * Every intentionally-thrown error in the backend should be an
 * AppError. The global error handler maps it 1:1 to a safe client
 * response; anything that ISN'T an AppError is treated as unexpected
 * and reported to the client as a generic INTERNAL_ERROR (detail stays
 * server-side, in the logs).
 */
export class AppError extends Error {
  readonly code: ErrorCode;
  readonly statusCode: number;
  /** Extra structured detail — logged server-side only, never sent to the client. */
  readonly internalDetail?: unknown;

  constructor(code: ErrorCode, message: string, internalDetail?: unknown) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.statusCode = statusByCode[code];
    this.internalDetail = internalDetail;
  }

  toClientBody() {
    return { error: { code: this.code, message: this.message } };
  }
}
