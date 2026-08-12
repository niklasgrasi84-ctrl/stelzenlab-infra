"use client";

import { useState } from "react";
import { Bell, CalendarClock, PhoneMissed, Sparkles, AlertTriangle } from "lucide-react";
import Link from "next/link";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { AppNotification, NotificationKind } from "@/types";
import { cn } from "@/lib/utils";

const kindIcon: Record<NotificationKind, typeof Bell> = {
  crm_lead: PhoneMissed,
  automation_failed: AlertTriangle,
  appointment: CalendarClock,
  ai_task: Sparkles,
  infrastructure_warning: AlertTriangle,
  system: Bell,
};

function timeAgo(iso: string) {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.round(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

export function NotificationsMenu({ notifications }: { notifications: AppNotification[] }) {
  const [items] = useState(notifications);
  const unreadCount = items.filter((n) => !n.read).length;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className="relative flex size-9 items-center justify-center rounded-lg text-muted transition-colors hover:bg-elevated hover:text-foreground"
          aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ""}`}
        >
          <Bell className="size-[18px]" />
          {unreadCount > 0 && (
            <span className="absolute right-1.5 top-1.5 flex size-2 rounded-full bg-accent" aria-hidden="true" />
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-80">
        <DropdownMenuLabel>Notifications</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <div className="max-h-96 overflow-y-auto">
          {items.length === 0 ? (
            <p className="px-3 py-6 text-center text-sm text-subtle">You&apos;re all caught up.</p>
          ) : (
            items.map((n) => {
              const Icon = kindIcon[n.kind];
              const content = (
                <div className="flex items-start gap-3 rounded-md px-2.5 py-2.5 text-left transition-colors hover:bg-overlay">
                  <div
                    className={cn(
                      "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full",
                      n.read ? "bg-elevated text-subtle" : "bg-accent-soft text-accent"
                    )}
                  >
                    <Icon className="size-3.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className={cn("text-sm", n.read ? "text-muted" : "font-medium text-foreground")}>{n.title}</p>
                    {n.body && <p className="mt-0.5 truncate text-xs text-subtle">{n.body}</p>}
                    <p className="mt-1 text-[11px] text-subtle">{timeAgo(n.createdAt)}</p>
                  </div>
                  {!n.read && <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />}
                </div>
              );
              return n.href ? (
                <Link key={n.id} href={n.href} className="block">
                  {content}
                </Link>
              ) : (
                <div key={n.id}>{content}</div>
              );
            })
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
