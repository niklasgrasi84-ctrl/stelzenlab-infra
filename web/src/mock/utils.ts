/**
 * MOCK DATA HELPERS
 * Relative-time helpers so demo data always looks current, regardless of
 * when the app is actually run — never hardcode calendar dates in mock data.
 */
export function minutesAgo(n: number): string {
  return new Date(Date.now() - n * 60_000).toISOString();
}
export function hoursAgo(n: number): string {
  return new Date(Date.now() - n * 3_600_000).toISOString();
}
export function daysAgo(n: number): string {
  return new Date(Date.now() - n * 86_400_000).toISOString();
}
export function daysFromNow(n: number): string {
  return new Date(Date.now() + n * 86_400_000).toISOString();
}
