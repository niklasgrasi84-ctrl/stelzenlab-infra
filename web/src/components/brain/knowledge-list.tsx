import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { formatRelativeTime } from "@/lib/format";
import { Search } from "lucide-react";
import type { KnowledgeItem } from "@/types";
import { categoryMeta } from "./category-meta";

export function KnowledgeList({ items }: { items: KnowledgeItem[] }) {
  if (items.length === 0) {
    return <EmptyState icon={Search} title="No results." description="Try a different search term or category." />;
  }

  return (
    <Card className="divide-y divide-border overflow-hidden">
      {items.map((item) => {
        const meta = categoryMeta[item.category];
        const Icon = meta.icon;
        return (
          <div key={item.id} className="flex items-start gap-4 p-4 sm:p-5">
            <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-elevated text-subtle">
              <Icon className="size-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-foreground">{item.title}</p>
              {item.summary && <p className="mt-0.5 line-clamp-2 text-sm text-muted">{item.summary}</p>}
              <div className="mt-2 flex items-center gap-2">
                <Badge variant="default">{meta.label}</Badge>
                <span className="text-xs text-subtle">Updated {formatRelativeTime(item.updatedAt)}</span>
              </div>
            </div>
          </div>
        );
      })}
    </Card>
  );
}
