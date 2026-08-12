import type { IntegrationStatus } from "@/types";
import { cn } from "@/lib/utils";

export const statusConfig: Record<
  IntegrationStatus,
  { label: string; dot: string; text: string }
> = {
  connected: { label: "Connected", dot: "bg-success", text: "text-success" },
  disconnected: { label: "Disconnected", dot: "bg-danger", text: "text-danger" },
  not_configured: { label: "Not configured", dot: "bg-subtle", text: "text-subtle" },
  error: { label: "Error", dot: "bg-danger", text: "text-danger" },
  coming_soon: { label: "Coming soon", dot: "bg-info", text: "text-info" },
};

export function StatusDot({ status, className }: { status: IntegrationStatus; className?: string }) {
  const cfg = statusConfig[status];
  const isHollow = status === "not_configured" || status === "coming_soon";
  return (
    <span
      className={cn(
        "inline-block size-1.5 rounded-full",
        isHollow ? "ring-1 ring-inset ring-current bg-transparent text-subtle" : cfg.dot,
        className
      )}
      aria-hidden="true"
    />
  );
}

/** Inline "● Connected" / "○ Not configured" style status label used throughout the app. */
export function StatusLabel({
  status,
  className,
}: {
  status: IntegrationStatus;
  className?: string;
}) {
  const cfg = statusConfig[status];
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs font-medium", cfg.text, className)}>
      <StatusDot status={status} />
      {cfg.label}
    </span>
  );
}

/** Small "Demo" pill for data that is mock/demo rather than live. Never implies a fake connection. */
export function DemoBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-accent/30 bg-accent-soft px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent",
        className
      )}
    >
      Demo
    </span>
  );
}
