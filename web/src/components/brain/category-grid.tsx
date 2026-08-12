import Link from "next/link";
import { cn } from "@/lib/utils";
import { categoryMeta, knowledgeCategories } from "./category-meta";
import type { KnowledgeCategory } from "@/types";

export function CategoryGrid({
  counts,
  activeCategory,
}: {
  counts: Record<string, number>;
  activeCategory?: KnowledgeCategory;
}) {
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
      {knowledgeCategories.map((category) => {
        const meta = categoryMeta[category];
        const Icon = meta.icon;
        const active = activeCategory === category;
        return (
          <Link
            key={category}
            href={active ? "/brain" : `/brain?category=${category}`}
            className={cn(
              "flex items-center gap-3 rounded-xl border px-4 py-3.5 transition-colors",
              active ? "border-accent/40 bg-accent-soft" : "border-border bg-surface hover:border-border-strong hover:bg-elevated"
            )}
          >
            <div className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg", active ? "text-accent" : "text-subtle")}>
              <Icon className="size-[18px]" />
            </div>
            <div className="min-w-0">
              <p className={cn("truncate text-sm font-medium", active ? "text-accent" : "text-foreground")}>{meta.label}</p>
              <p className="text-xs text-subtle">{counts[category] ?? 0} items</p>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
