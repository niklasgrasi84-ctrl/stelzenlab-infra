import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DemoBadge } from "@/components/ui/status";
import type { ActivityItem } from "@/mock/activity";

function formatTime(iso: string) {
  const date = new Date(iso);
  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();
  const time = date.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
  return isToday ? time : "Yesterday";
}

export function ActivityFeed({ items }: { items: ActivityItem[] }) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle>Recent Activity</CardTitle>
        <DemoBadge />
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {items.map((item) => (
          <div key={item.id} className="flex gap-4">
            <span className="w-14 shrink-0 pt-0.5 text-xs tabular-nums text-subtle">{formatTime(item.createdAt)}</span>
            <span className="relative flex-1 pb-4 text-sm text-foreground before:absolute before:-left-[1.15rem] before:top-1.5 before:size-1.5 before:rounded-full before:bg-border-strong last:pb-0">
              {item.label}
            </span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
