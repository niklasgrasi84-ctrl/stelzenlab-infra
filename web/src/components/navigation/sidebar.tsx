"use client";

import { primaryNav, secondaryNav } from "@/config/navigation";
import { branding } from "@/config/branding";
import { NavLink } from "./nav-link";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { AuthSession } from "@/types";

function initialsOf(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function Sidebar({ session }: { session: AuthSession }) {
  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-background lg:flex">
      <div className="flex h-16 items-center gap-2.5 px-5">
        <div className="flex size-8 items-center justify-center rounded-lg bg-accent text-sm font-bold text-accent-foreground">
          {branding.initials}
        </div>
        <div className="leading-tight">
          <p className="text-sm font-semibold text-foreground">{branding.shortName}</p>
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-3 py-2">
        {primaryNav.map((item) => (
          <NavLink key={item.key} item={item} />
        ))}
      </nav>

      <div className="px-3 pb-3">
        <Separator className="mb-3" />
        <div className="flex flex-col gap-0.5">
          {secondaryNav.map((item) => (
            <NavLink key={item.key} item={item} />
          ))}
        </div>
        <Separator className="my-3" />
        <div className="flex items-center gap-2.5 rounded-lg px-2 py-1.5">
          <Avatar className="size-8">
            <AvatarFallback>{initialsOf(session.user.name)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 leading-tight">
            <p className="truncate text-sm font-medium text-foreground">{session.user.name}</p>
            <p className="truncate text-xs text-subtle capitalize">{session.user.role}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
