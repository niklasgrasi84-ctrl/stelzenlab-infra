import { Sparkles, Users, BrainCog, Workflow, FolderKanban, Server } from "lucide-react";
import { AskHermesBar } from "@/components/ai/ask-hermes-bar";
import { QuickActionCard } from "@/components/dashboard/quick-action-card";
import { StatTile } from "@/components/dashboard/stat-tile";
import { ActivityFeed } from "@/components/dashboard/activity-feed";
import { SystemStatusList } from "@/components/dashboard/system-status-list";
import { getSession } from "@/lib/auth/session";
import { getCRMProvider } from "@/services/crm/crm.service";
import { getProjectsProvider } from "@/services/projects/projects.service";
import { getAutomationProvider } from "@/services/automation/automation.service";
import { getIntegrations } from "@/config/integrations";
import { mockActivityFeed } from "@/mock/activity";

function greetingForHour(hour: number) {
  if (hour < 5) return "Good night";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default async function HomePage() {
  const [session, leads, projects, automations] = await Promise.all([
    getSession(),
    getCRMProvider().getLeads(),
    getProjectsProvider().getProjects(),
    getAutomationProvider().getAutomations(),
  ]);
  const integrations = getIntegrations();

  const openLeads = leads.filter((l) => l.stage !== "customer" && l.stage !== "lost").length;
  const activeProjects = projects.filter((p) => p.status === "active").length;
  const pendingTasks = projects.flatMap((p) => p.tasks).filter((t) => !t.done).length;
  const activeAutomations = automations.filter((a) => a.status === "active");
  const avgSuccess =
    activeAutomations.length > 0
      ? Math.round(
          (activeAutomations.reduce((sum, a) => sum + (a.successRate ?? 0), 0) / activeAutomations.length) * 100
        )
      : 0;

  const greeting = greetingForHour(new Date().getHours());

  return (
    <div className="flex flex-col gap-10">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {greeting}, {session.user.name}.
          </h1>
          <p className="mt-1 text-muted">Here&apos;s what&apos;s happening at Stelzen Lab.</p>
        </div>
        <AskHermesBar />
      </div>

      <section>
        <h2 className="mb-3 text-sm font-medium text-muted">Quick Actions</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          <QuickActionCard href="/hermes" icon={Sparkles} title="Hermes" description="Talk to your AI operator." accent />
          <QuickActionCard href="/crm" icon={Users} title="CRM" description="Manage leads and customers." />
          <QuickActionCard href="/brain" icon={BrainCog} title="Company Brain" description="Access company knowledge." />
          <QuickActionCard href="/automations" icon={Workflow} title="Automations" description="Monitor workflows." />
          <QuickActionCard href="/projects" icon={FolderKanban} title="Projects" description="View active initiatives." />
          <QuickActionCard href="/infrastructure" icon={Server} title="Infrastructure" description="Servers and services." />
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-medium text-muted">Today&apos;s Overview</h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatTile label="Open Leads" value={String(openLeads)} />
          <StatTile label="Active Projects" value={String(activeProjects)} />
          <StatTile label="Pending Tasks" value={String(pendingTasks)} />
          <StatTile label="Automation Health" value={activeAutomations.length > 0 ? `${avgSuccess}%` : "—"} accent />
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ActivityFeed items={mockActivityFeed} />
        <SystemStatusList integrations={integrations} />
      </section>
    </div>
  );
}
