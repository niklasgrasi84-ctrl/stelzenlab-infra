import Link from "next/link";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { recentKnowledgeSearches } from "@/mock/knowledge";

export function KnowledgeSearchForm({ query }: { query?: string }) {
  return (
    <div className="space-y-3">
      <form action="/brain" method="get" className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-subtle" />
        <Input name="q" defaultValue={query} placeholder="Search company knowledge..." className="h-12 pl-10 text-[15px]" />
      </form>
      {!query && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-subtle">Recent:</span>
          {recentKnowledgeSearches.map((term) => (
            <Link
              key={term}
              href={`/brain?q=${encodeURIComponent(term)}`}
              className="rounded-full border border-border bg-surface px-3 py-1 text-xs text-muted transition-colors hover:border-border-strong hover:text-foreground"
            >
              {term}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
