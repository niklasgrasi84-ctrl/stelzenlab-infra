import Link from "next/link";
import { Card } from "@/components/ui/card";
import type { Project } from "@/types";
import { ProjectStatusBadge } from "./status-badge";

export function ProjectCard({ project }: { project: Project }) {
  const doneTasks = project.tasks.filter((t) => t.done).length;

  return (
    <Link href={`/projects/${project.id}`}>
      <Card className="flex h-full flex-col gap-3 p-5 transition-colors hover:border-border-strong hover:bg-elevated">
        <div className="flex items-start justify-between gap-3">
          <p className="text-sm font-medium text-foreground">{project.name}</p>
          <ProjectStatusBadge status={project.status} />
        </div>
        <p className="line-clamp-2 flex-1 text-sm text-muted">{project.description}</p>
        <div className="flex items-center justify-between text-xs text-subtle">
          <span>
            {doneTasks}/{project.tasks.length} tasks done
          </span>
          {project.tags?.[0] && <span>#{project.tags[0]}</span>}
        </div>
      </Card>
    </Link>
  );
}
