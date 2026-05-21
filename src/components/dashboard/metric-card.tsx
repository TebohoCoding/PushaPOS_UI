import type { LucideIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

interface MetricCardProps {
  icon: LucideIcon;
  label: string;
  value: string;
  helper: string;
  accent?: "brand" | "success" | "warning" | "danger";
}

export function MetricCard({
  icon: Icon,
  label,
  value,
  helper,
  accent = "brand",
}: MetricCardProps) {
  return (
    <Card className="overflow-hidden">
      <CardContent className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              {label}
            </p>
            <p className="mt-3 text-3xl font-semibold tracking-tight">{value}</p>
            <p className="mt-2 text-sm text-muted-foreground">{helper}</p>
          </div>
          <Badge className="px-3 py-2" variant={accent}>
            <Icon className="size-4" />
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}

