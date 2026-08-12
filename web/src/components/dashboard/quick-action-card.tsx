import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowUpRight } from "lucide-react";

export function QuickActionCard({
  href,
  icon: Icon,
  title,
  description,
  accent = false,
}: {
  href: string;
  icon: LucideIcon;
  title: string;
  description: string;
  accent?: boolean;
}) {
  return (
    <Link
      href={href}
      className="group relative flex flex-col gap-3 rounded-xl border border-border bg-surface p-5 transition-colors hover:border-border-strong hover:bg-elevated"
    >
      <div
        className={
          accent
            ? "flex size-9 items-center justify-center rounded-lg bg-accent-soft text-accent"
            : "flex size-9 items-center justify-center rounded-lg bg-elevated text-foreground"
        }
      >
        <Icon className="size-[18px]" />
      </div>
      <div>
        <p className="text-sm font-medium text-foreground">{title}</p>
        <p className="mt-0.5 text-sm text-muted">{description}</p>
      </div>
      <ArrowUpRight className="absolute right-4 top-4 size-4 text-subtle opacity-0 transition-opacity group-hover:opacity-100" />
    </Link>
  );
}
