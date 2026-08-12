"use client";

import { Search } from "lucide-react";
import { NotificationsMenu } from "@/components/notifications/notifications-menu";
import { UserMenu } from "@/components/navigation/user-menu";
import { useCommandPalette } from "@/components/command/command-palette-provider";
import type { AppNotification, AuthSession } from "@/types";

export function Topbar({ session, notifications }: { session: AuthSession; notifications: AppNotification[] }) {
  const { setOpen } = useCommandPalette();

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur-md sm:px-6">
      <button
        onClick={() => setOpen(true)}
        className="flex h-9 flex-1 max-w-xs items-center gap-2 rounded-lg border border-border bg-elevated px-3 text-sm text-subtle transition-colors hover:border-border-strong hover:text-muted"
      >
        <Search className="size-3.5" />
        <span className="hidden sm:inline">Search anything...</span>
        <span className="sm:hidden">Search</span>
        <kbd className="ml-auto hidden rounded border border-border px-1.5 py-0.5 text-[10px] text-subtle sm:block">
          ⌘K
        </kbd>
      </button>

      <div className="ml-auto flex items-center gap-2">
        <NotificationsMenu notifications={notifications} />
        <UserMenu session={session} />
      </div>
    </header>
  );
}
