"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Users, BrainCog, FolderKanban, Workflow, Compass, CornerDownLeft } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { searchEverything } from "@/services/search/search.service";
import type { SearchCategory } from "@/services/search/types";
import { useCommandPalette } from "./command-palette-provider";
import { cn } from "@/lib/utils";

const categoryIcon: Record<SearchCategory, typeof Search> = {
  navigation: Compass,
  crm: Users,
  brain: BrainCog,
  projects: FolderKanban,
  automations: Workflow,
};

const categoryLabel: Record<SearchCategory, string> = {
  navigation: "Go to",
  crm: "CRM",
  brain: "Company Brain",
  projects: "Projects",
  automations: "Automations",
};

export function CommandPalette() {
  const { open, setOpen } = useCommandPalette();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const router = useRouter();

  const results = useMemo(() => searchEverything(query), [query]);

  function handleOpenChange(next: boolean) {
    setOpen(next);
    setQuery("");
    setActiveIndex(0);
  }

  function go(href: string) {
    handleOpenChange(false);
    router.push(href);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, Math.max(results.length - 1, 0)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && results[activeIndex]) {
      e.preventDefault();
      go(results[activeIndex].href);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent showClose={false} className="top-[18%] max-w-xl translate-y-0 gap-0 p-0">
        <DialogTitle className="sr-only">Search anything</DialogTitle>
        <div className="flex items-center gap-3 border-b border-border px-4">
          <Search className="size-4 shrink-0 text-subtle" />
          <Input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Search anything..."
            className="h-14 border-none bg-transparent px-0 text-base focus-visible:ring-0"
          />
          <kbd className="hidden shrink-0 rounded border border-border px-1.5 py-0.5 text-[10px] text-subtle sm:block">
            ESC
          </kbd>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {query.trim() === "" && (
            <p className="px-3 py-8 text-center text-sm text-subtle">
              Search CRM, Company Brain, Projects, Automations, or jump to a section.
            </p>
          )}
          {query.trim() !== "" && results.length === 0 && (
            <p className="px-3 py-8 text-center text-sm text-subtle">No results for &ldquo;{query}&rdquo;.</p>
          )}
          {results.map((result, i) => {
            const Icon = categoryIcon[result.category];
            return (
              <button
                key={result.id}
                onClick={() => go(result.href)}
                onMouseEnter={() => setActiveIndex(i)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors",
                  i === activeIndex ? "bg-elevated text-foreground" : "text-muted"
                )}
              >
                <Icon className="size-4 shrink-0 text-subtle" />
                <span className="flex-1 truncate">{result.title}</span>
                {result.subtitle && <span className="shrink-0 truncate text-xs text-subtle">{result.subtitle}</span>}
                {i === activeIndex && <CornerDownLeft className="size-3.5 shrink-0 text-subtle" />}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-4 border-t border-border px-4 py-2.5 text-[11px] text-subtle">
          <span>{Object.values(categoryLabel).join(" · ")}</span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
