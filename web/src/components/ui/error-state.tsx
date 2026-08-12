import { AlertTriangle } from "lucide-react";
import { Button } from "./button";
import { cn } from "@/lib/utils";

/**
 * Standard "integration unreachable" state — used instead of a generic
 * crash whenever a provider call fails or times out. Never shows a raw
 * stack trace or exception to the user.
 */
export function ErrorState({
  title,
  description = "This integration may be unavailable or not configured.",
  onRetry,
  settingsHref,
  className,
}: {
  title: string;
  description?: string;
  onRetry?: () => void;
  settingsHref?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-xl border border-border bg-surface px-6 py-14 text-center",
        className
      )}
    >
      <div className="flex size-11 items-center justify-center rounded-full bg-danger/10 text-danger">
        <AlertTriangle className="size-5" />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-medium text-foreground">{title}</p>
        <p className="max-w-sm text-sm text-muted">{description}</p>
      </div>
      <div className="flex gap-2 pt-1">
        {onRetry && (
          <Button variant="secondary" size="sm" onClick={onRetry}>
            Retry
          </Button>
        )}
        {settingsHref && (
          <Button variant="ghost" size="sm" asChild>
            <a href={settingsHref}>Integration Settings</a>
          </Button>
        )}
      </div>
    </div>
  );
}
