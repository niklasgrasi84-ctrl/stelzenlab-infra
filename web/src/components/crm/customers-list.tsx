import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { formatCurrency, formatRelativeTime } from "@/lib/format";
import type { Customer } from "@/types";
import { Building2 } from "lucide-react";

const statusVariant: Record<Customer["status"], React.ComponentProps<typeof Badge>["variant"]> = {
  active: "success",
  at_risk: "warning",
  churned: "danger",
};
const statusLabel: Record<Customer["status"], string> = {
  active: "Active",
  at_risk: "At risk",
  churned: "Churned",
};

export function CustomersList({ customers }: { customers: Customer[] }) {
  if (customers.length === 0) {
    return (
      <EmptyState icon={Building2} title="No customers yet." description="Converted leads will appear here as customers." />
    );
  }

  return (
    <Card className="divide-y divide-border overflow-hidden">
      {customers.map((customer) => (
        <div key={customer.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-4 sm:p-5">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-foreground">{customer.company}</p>
            <p className="truncate text-xs text-muted">
              {customer.name}
              {customer.contactEmail ? ` · ${customer.contactEmail}` : ""}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:shrink-0">
            <Badge variant={statusVariant[customer.status]}>{statusLabel[customer.status]}</Badge>
            <div className="min-w-24">
              <p className="text-subtle">Last activity</p>
              <p className="text-foreground">{formatRelativeTime(customer.lastActivityAt)}</p>
            </div>
            <div className="min-w-20 text-right sm:text-left">
              <p className="text-subtle">Revenue</p>
              <p className="font-medium text-foreground">{formatCurrency(customer.revenue, customer.currency)}</p>
            </div>
          </div>
        </div>
      ))}
    </Card>
  );
}
