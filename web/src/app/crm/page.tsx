import type { Metadata } from "next";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PipelineBoard } from "@/components/crm/pipeline-board";
import { LeadsList } from "@/components/crm/leads-list";
import { CustomersList } from "@/components/crm/customers-list";
import { IntegrationStatusBanner } from "@/components/integrations/integration-status-banner";
import { getCRMProvider } from "@/services/crm/crm.service";
import { getIntegration } from "@/config/integrations";

export const metadata: Metadata = { title: "CRM" };

export default async function CrmPage() {
  const provider = getCRMProvider();
  const [leads, customers] = await Promise.all([provider.getLeads(), provider.getCustomers()]);
  const integration = getIntegration("twentyCrm")!;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">CRM</h1>
        <p className="mt-1 text-muted">Leads and customers across Stelzen Lab.</p>
      </div>

      <IntegrationStatusBanner name={integration.name} status={integration.status} publicEndpoint={integration.publicEndpoint} />

      <Tabs defaultValue="pipeline">
        <TabsList>
          <TabsTrigger value="pipeline">Pipeline</TabsTrigger>
          <TabsTrigger value="leads">Leads</TabsTrigger>
          <TabsTrigger value="customers">Customers</TabsTrigger>
        </TabsList>
        <TabsContent value="pipeline">
          <PipelineBoard leads={leads} />
        </TabsContent>
        <TabsContent value="leads">
          <LeadsList leads={leads} />
        </TabsContent>
        <TabsContent value="customers">
          <CustomersList customers={customers} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
