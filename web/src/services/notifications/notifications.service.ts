import { mockNotifications } from "@/mock/notifications";
import type { AppNotification } from "@/types";

/**
 * Notifications are internal today (no external provider). Kept as a
 * service function rather than a direct mock import so a future push
 * notification backend (see docs) slots in without touching callers.
 */
export async function getNotifications(): Promise<AppNotification[]> {
  return mockNotifications;
}
