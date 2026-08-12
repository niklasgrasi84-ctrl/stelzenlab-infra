import type { Metadata } from "next";
import { KnowledgeSearchForm } from "@/components/brain/knowledge-search-form";
import { CategoryGrid } from "@/components/brain/category-grid";
import { KnowledgeList } from "@/components/brain/knowledge-list";
import { IntegrationStatusBanner } from "@/components/integrations/integration-status-banner";
import { getBrainProvider } from "@/services/brain/brain.service";
import { getIntegration } from "@/config/integrations";
import type { KnowledgeCategory } from "@/types";

export const metadata: Metadata = { title: "Company Brain" };

export default async function BrainPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const { q, category } = await searchParams;
  const provider = getBrainProvider();
  const allItems = await provider.search("");
  const results = q ? await provider.search(q) : allItems;
  const filtered = category ? results.filter((i) => i.category === category) : results;

  const counts = allItems.reduce<Record<string, number>>((acc, item) => {
    acc[item.category] = (acc[item.category] ?? 0) + 1;
    return acc;
  }, {});

  const integration = getIntegration("companyBrain")!;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Company Brain</h1>
        <p className="mt-1 text-muted">Company knowledge, SOPs, and documentation.</p>
      </div>

      <IntegrationStatusBanner name={integration.name} status={integration.status} publicEndpoint={integration.publicEndpoint} />

      <KnowledgeSearchForm query={q} />

      <CategoryGrid counts={counts} activeCategory={category as KnowledgeCategory | undefined} />

      <div>
        <h2 className="mb-3 text-sm font-medium text-muted">
          {q ? `Results for "${q}"` : category ? "Filtered" : "All items"}
        </h2>
        <KnowledgeList items={filtered} />
      </div>
    </div>
  );
}
