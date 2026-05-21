import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3 } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { formatCurrency } from "@/lib/utils";

interface SalesHourChartProps {
  data: Array<{
    hour: string;
    sales: number;
    orders: number;
  }>;
  currency: string;
}

export function SalesHourChart({ data, currency }: SalesHourChartProps) {
  const hasActivity = data.some((point) => point.sales > 0 || point.orders > 0);

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Sales by hour</CardTitle>
        <CardDescription>
          A quick read on service pacing across the day.
        </CardDescription>
      </CardHeader>
      <CardContent className="h-[320px]">
        {!hasActivity ? (
          <EmptyState
            className="h-full border-0 shadow-none"
            description="Orders from today will populate this chart automatically once service begins."
            icon={BarChart3}
            title="No sales activity yet"
          />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="salesFill" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="5%" stopColor="#c96e32" stopOpacity={0.5} />
                  <stop offset="95%" stopColor="#c96e32" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#e7ded4" vertical={false} />
              <XAxis
                axisLine={false}
                dataKey="hour"
                tickLine={false}
                tick={{ fill: "#7a6d62", fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                tickFormatter={(value) => `${value}`}
                tickLine={false}
                tick={{ fill: "#7a6d62", fontSize: 12 }}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: 18,
                  borderColor: "#eaded2",
                  boxShadow: "0 18px 40px -24px rgba(15, 23, 42, 0.25)",
                }}
                formatter={(value: number, name) =>
                  name === "sales" ? formatCurrency(value, currency) : value
                }
              />
              <Area
                dataKey="sales"
                fill="url(#salesFill)"
                fillOpacity={1}
                stroke="#c96e32"
                strokeWidth={3}
                type="monotone"
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
