import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, Lock, KeyRound, ServerCog, Moon, ArrowUpRight } from "lucide-react";
import { SettingsNav } from "@/components/settings/settings-nav";
import { SettingsSection } from "@/components/settings/settings-section";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { StatusLabel } from "@/components/ui/status";
import { Button } from "@/components/ui/button";
import { getSession } from "@/lib/auth/session";
import { mockUsers } from "@/mock/users";
import { ROLE_PERMISSIONS, hasPermission } from "@/lib/auth/permissions";
import { getIntegrations } from "@/config/integrations";
import { getAIStatus } from "@/services/ai/ai.service";
import { AI_TOOL_REGISTRY } from "@/services/ai/tools";
import { env } from "@/config/environment";
import type { Role } from "@/types";

export const metadata: Metadata = { title: "Settings" };

const roleOrder: Role[] = ["owner", "admin", "partner", "employee", "viewer"];

function initialsOf(name: string) {
  return name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();
}

export default async function SettingsPage() {
  const session = await getSession();
  const integrations = getIntegrations();
  const connectedCount = integrations.filter((i) => i.status === "connected").length;
  const aiStatus = getAIStatus();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Settings</h1>
        <p className="mt-1 text-muted">Profile, team, integrations, and system configuration.</p>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        <SettingsNav />

        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <SettingsSection id="profile" title="Profile" description="Your account in Stelzen Lab OS.">
            <div className="flex items-center gap-4">
              <Avatar className="size-14">
                <AvatarFallback className="text-base">{initialsOf(session.user.name)}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium text-foreground">{session.user.name}</p>
                <p className="text-sm text-muted">{session.user.email}</p>
                <p className="mt-1 text-xs capitalize text-subtle">
                  {session.user.title ?? session.user.role} · {session.organization.name}
                </p>
              </div>
            </div>
            <p className="mt-4 text-xs text-subtle">
              Profile editing becomes available once Supabase Auth is connected. You&apos;re currently in Demo Mode,
              signed in as the demo owner account.
            </p>
          </SettingsSection>

          <SettingsSection id="team" title="Team" description="People with access to Stelzen Lab OS.">
            <div className="flex flex-col divide-y divide-border">
              {mockUsers.map((user) => (
                <div key={user.id} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center gap-3">
                    <Avatar className="size-9">
                      <AvatarFallback>{initialsOf(user.name)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-medium text-foreground">{user.name}</p>
                      <p className="text-xs text-subtle">{user.email}</p>
                    </div>
                  </div>
                  <Badge variant="default" className="capitalize">
                    {user.role}
                  </Badge>
                </div>
              ))}
            </div>
            <Button
              variant="secondary"
              size="sm"
              className="mt-4"
              disabled
              title={
                hasPermission(session.permissions, "team.manage")
                  ? "Requires Supabase Auth to invite real teammates"
                  : "You don't have permission to invite teammates"
              }
            >
              Invite teammate
            </Button>
          </SettingsSection>

          <SettingsSection
            id="roles"
            title="Roles & Permissions"
            description="Built to scale from 2 founders to a full team — every check goes through this matrix."
          >
            <div className="flex flex-col gap-4">
              {roleOrder.map((role) => (
                <div key={role} className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
                  <Badge variant={role === "owner" ? "accent" : "default"} className="w-fit shrink-0 capitalize">
                    {role}
                  </Badge>
                  <div className="flex flex-wrap gap-1.5">
                    {ROLE_PERMISSIONS[role].map((p) => (
                      <span key={p} className="rounded-md bg-elevated px-2 py-0.5 font-mono text-[11px] text-muted">
                        {p}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </SettingsSection>

          <SettingsSection
            id="integrations"
            title="Integrations"
            description={`${connectedCount} of ${integrations.length} connected.`}
            action={
              <Link href="/settings/integrations">
                <Button variant="secondary" size="sm">
                  Open Integration Center <ArrowUpRight className="size-3.5" />
                </Button>
              </Link>
            }
          >
            <div className="flex flex-col divide-y divide-border">
              {integrations.slice(0, 6).map((i) => (
                <div key={i.key} className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0">
                  <span className="text-sm text-foreground">{i.name}</span>
                  <StatusLabel status={i.status} />
                </div>
              ))}
            </div>
          </SettingsSection>

          <SettingsSection id="ai" title="AI" description="Hermes configuration and the future tool router.">
            <div className="flex items-center justify-between rounded-lg border border-border bg-elevated px-4 py-3">
              <span className="text-sm text-foreground">Hermes</span>
              <StatusLabel status={aiStatus} />
            </div>
            <p className="mb-2 mt-4 text-xs font-medium uppercase tracking-wide text-subtle">Planned tools</p>
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(AI_TOOL_REGISTRY).map(([name]) => (
                <span key={name} className="rounded-md bg-elevated px-2 py-0.5 font-mono text-[11px] text-muted">
                  {name}
                </span>
              ))}
            </div>
          </SettingsSection>

          <SettingsSection id="notifications" title="Notifications" description="What Stelzen Lab OS can notify you about.">
            <div className="flex flex-col divide-y divide-border">
              {[
                ["New CRM lead", "crm_lead"],
                ["Automation failed", "automation_failed"],
                ["New appointment", "appointment"],
                ["Hermes completed a task", "ai_task"],
                ["Infrastructure warning", "infrastructure_warning"],
              ].map(([label, key]) => (
                <div key={key} className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0">
                  <span className="text-sm text-foreground">{label}</span>
                  <Badge variant="default">In-app</Badge>
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs text-subtle">Push notifications become available once a mobile push provider is connected.</p>
          </SettingsSection>

          <SettingsSection id="security" title="Security" description="How Stelzen Lab OS handles secrets and access.">
            <div className="flex flex-col gap-3">
              {[
                { icon: KeyRound, text: "API keys and service-role credentials are read only in server components and route handlers — never sent to the browser." },
                { icon: Lock, text: "Every integration client (Hermes, Twenty CRM, n8n, Infrastructure API) lives behind a server-only module." },
                { icon: ShieldCheck, text: "Supabase Row Level Security is the intended access model once the database is connected." },
              ].map(({ icon: Icon, text }, i) => (
                <div key={i} className="flex items-start gap-3">
                  <Icon className="mt-0.5 size-4 shrink-0 text-accent" />
                  <p className="text-sm text-muted">{text}</p>
                </div>
              ))}
            </div>
          </SettingsSection>

          <SettingsSection id="appearance" title="Appearance" description="Visual theme for Stelzen Lab OS.">
            <div className="flex items-center justify-between rounded-lg border border-border bg-elevated px-4 py-3">
              <div className="flex items-center gap-2.5">
                <Moon className="size-4 text-accent" />
                <span className="text-sm text-foreground">Stelzen Lab Dark</span>
              </div>
              <Badge variant="accent">Default</Badge>
            </div>
            <p className="mt-3 text-xs text-subtle">A light theme is not planned — Stelzen Lab OS is designed dark-first.</p>
          </SettingsSection>

          <SettingsSection id="system" title="System" description="Runtime and environment information.">
            <div className="flex flex-col divide-y divide-border">
              <div className="flex items-center justify-between py-2.5 first:pt-0">
                <span className="flex items-center gap-2 text-sm text-foreground">
                  <ServerCog className="size-4 text-subtle" /> Mode
                </span>
                <Badge variant={session.mode === "demo" ? "accent" : "success"} className="capitalize">
                  {session.mode === "demo" ? "Demo Mode" : "Live"}
                </Badge>
              </div>
              <div className="flex items-center justify-between py-2.5 last:pb-0">
                <span className="text-sm text-foreground">App URL</span>
                <span className="text-sm text-subtle">{env.app.url ?? "Not configured"}</span>
              </div>
            </div>
          </SettingsSection>
        </div>
      </div>
    </div>
  );
}
