import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Circle, Workflow, Users, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DemoBadge } from "@/components/ui/status";
import { ProjectStatusBadge } from "@/components/projects/status-badge";
import { formatRelativeTime } from "@/lib/format";
import { getProjectsProvider } from "@/services/projects/projects.service";
import { mockUsers } from "@/mock/users";
import { mockAutomations } from "@/mock/automations";
import { mockCustomers, mockLeads } from "@/mock/leads";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const project = await getProjectsProvider().getProject(id);
  return { title: project?.name ?? "Project" };
}

function userName(id: string) {
  return mockUsers.find((u) => u.id === id)?.name ?? "Unknown";
}

export default async function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = await getProjectsProvider().getProject(id);
  if (!project) notFound();

  const relatedAutomations = mockAutomations.filter((a) => project.relatedAutomationIds?.includes(a.id));
  const relatedCrm = [...mockLeads, ...mockCustomers].filter((c) => project.relatedCrmIds?.includes(c.id));

  return (
    <div className="flex flex-col gap-6">
      <Link href="/projects" className="flex w-fit items-center gap-1.5 text-sm text-muted transition-colors hover:text-foreground">
        <ArrowLeft className="size-3.5" /> Projects
      </Link>

      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">{project.name}</h1>
          <ProjectStatusBadge status={project.status} />
        </div>
        <p className="max-w-2xl text-muted">{project.description}</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <CardTitle>Tasks</CardTitle>
              <DemoBadge />
            </CardHeader>
            <CardContent className="flex flex-col gap-1">
              {project.tasks.length === 0 ? (
                <p className="text-sm text-subtle">No tasks yet.</p>
              ) : (
                project.tasks.map((task) => {
                  const Icon = task.done ? CheckCircle2 : Circle;
                  return (
                    <div key={task.id} className="flex items-center gap-3 rounded-md px-1 py-2">
                      <Icon className={task.done ? "size-4 shrink-0 text-success" : "size-4 shrink-0 text-subtle"} />
                      <span className={task.done ? "flex-1 text-sm text-subtle line-through" : "flex-1 text-sm text-foreground"}>
                        {task.title}
                      </span>
                      {task.dueAt && !task.done && (
                        <span className="shrink-0 text-xs text-subtle">{formatRelativeTime(task.dueAt)}</span>
                      )}
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Notes</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {project.notes.length === 0 ? (
                <p className="text-sm text-subtle">No notes yet.</p>
              ) : (
                project.notes.map((note) => (
                  <div key={note.id} className="border-l-2 border-border pl-3.5">
                    <p className="text-sm text-foreground">{note.body}</p>
                    <p className="mt-1 text-xs text-subtle">
                      {userName(note.authorId)} · {formatRelativeTime(note.createdAt)}
                    </p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Activity</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3.5">
              {project.activity.length === 0 ? (
                <p className="text-sm text-subtle">No activity yet.</p>
              ) : (
                project.activity.map((item) => (
                  <div key={item.id} className="flex items-center justify-between gap-4 text-sm">
                    <span className="text-foreground">{item.label}</span>
                    <span className="shrink-0 text-xs text-subtle">{formatRelativeTime(item.createdAt)}</span>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          {project.aiContext && (
            <Card className="border-accent/30 bg-accent-soft/40">
              <CardHeader className="flex-row items-center gap-2 space-y-0">
                <Sparkles className="size-4 text-accent" />
                <CardTitle className="text-accent">AI Context</CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="text-sm text-foreground/90">{project.aiContext}</p>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader className="flex-row items-center gap-2 space-y-0">
              <Workflow className="size-4 text-subtle" />
              <CardTitle>Related Automations</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2 pt-0">
              {relatedAutomations.length === 0 ? (
                <p className="text-sm text-subtle">None linked.</p>
              ) : (
                relatedAutomations.map((a) => (
                  <Link key={a.id} href="/automations" className="text-sm text-foreground hover:text-accent">
                    {a.name}
                  </Link>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-center gap-2 space-y-0">
              <Users className="size-4 text-subtle" />
              <CardTitle>Related CRM</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2 pt-0">
              {relatedCrm.length === 0 ? (
                <p className="text-sm text-subtle">None linked.</p>
              ) : (
                relatedCrm.map((c) => (
                  <Link key={c.id} href="/crm" className="text-sm text-foreground hover:text-accent">
                    {c.company}
                  </Link>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
