"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "@/config/navigation";
import { cn } from "@/lib/utils";

function isActivePath(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function NavLink({ item, className }: { item: NavItem; className?: string }) {
  const pathname = usePathname();
  const active = isActivePath(pathname, item.href);
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      className={cn(
        "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
        active ? "bg-elevated text-foreground" : "text-muted hover:bg-elevated/60 hover:text-foreground",
        className
      )}
      aria-current={active ? "page" : undefined}
    >
      <Icon
        className={cn("size-[18px] shrink-0 transition-colors", active ? "text-accent" : "text-subtle group-hover:text-foreground")}
      />
      <span>{item.label}</span>
    </Link>
  );
}
