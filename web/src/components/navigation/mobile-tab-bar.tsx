"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { mobileTabs, primaryNav, secondaryNav } from "@/config/navigation";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { branding } from "@/config/branding";

function isActivePath(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function MobileTabBar() {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);

  // Sections not already on the tab bar — shown in the "More" sheet.
  const moreItems = [...primaryNav.slice(4), ...secondaryNav];

  return (
    <>
      <nav
        className="fixed inset-x-0 bottom-0 z-30 flex h-[calc(4.25rem+env(safe-area-inset-bottom))] items-stretch border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
        aria-label="Primary"
      >
        {mobileTabs.map((item) => {
          const Icon = item.icon;
          if (item.key === "more") {
            const anyMoreActive = moreItems.some((m) => isActivePath(pathname, m.href));
            return (
              <button
                key="more"
                onClick={() => setMoreOpen(true)}
                className={cn(
                  "flex flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium",
                  anyMoreActive ? "text-accent" : "text-subtle"
                )}
              >
                <Icon className="size-5" />
                {item.label}
              </button>
            );
          }
          const active = isActivePath(pathname, item.href);
          return (
            <Link
              key={item.key}
              href={item.href}
              className={cn(
                "flex flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors",
                active ? "text-accent" : "text-subtle"
              )}
              aria-current={active ? "page" : undefined}
            >
              <Icon className="size-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <Dialog open={moreOpen} onOpenChange={setMoreOpen}>
        <DialogContent className="bottom-0 top-auto left-0 right-0 max-w-none translate-x-0 translate-y-0 rounded-b-none rounded-t-2xl border-b-0 pb-[calc(1.5rem+env(safe-area-inset-bottom))] data-[state=open]:slide-in-from-bottom-8 lg:hidden">
          <DialogTitle className="mb-2 text-sm text-subtle">{branding.shortName} — All sections</DialogTitle>
          <div className="grid grid-cols-3 gap-2 pt-1">
            {moreItems.map((item) => {
              const Icon = item.icon;
              const active = isActivePath(pathname, item.href);
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  onClick={() => setMoreOpen(false)}
                  className={cn(
                    "flex flex-col items-center gap-2 rounded-xl border border-border px-3 py-4 text-center text-xs font-medium transition-colors",
                    active ? "border-accent/40 bg-accent-soft text-accent" : "text-muted hover:bg-elevated"
                  )}
                >
                  <Icon className="size-5" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
