import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Boxes, CreditCard, TrendingUp, Users2 } from "lucide-react";
import { useEffect, useState } from "react";

import { MetricCard } from "@/components/dashboard/metric-card";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { LoadingScreen } from "@/components/ui/loading-screen";
import { getReportsSnapshot } from "@/lib/queries";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { useAuth } from "@/routes/auth-provider";
import type { ReportsSnapshot } from "@/types";

export function ManagerReportsPage() {
  const { organisation } = useAuth();
  const [snapshot, setSnapshot] = useState<ReportsSnapshot | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      const data = await getReportsSnapshot();

      if (!cancelled) {
        setSnapshot(data);
        setLoading(false);
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading && !snapshot) {
    return <LoadingScreen label="Building reports snapshot..." />;
  }

  const currency = organisation?.currency || "USD";
  const data = snapshot ?? {
    grossSales: 0,
    totalOrders: 0,
    averageOrderValue: 0,
    paymentBreakdown: [],
    staffPerformance: [],
    inventoryCostTotal: 0,
    lowStockCount: 0,
  };

  return (
    <div className="space-y-6">
      <PageHeader
        actions={<Badge variant="outline">Rolling 7-day summary</Badge>}
        description="A demo-ready reporting surface for revenue, payments, staff performance, and inventory exposure."
        eyebrow="Performance reporting"
        title="Business insights"
      />

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          helper="Recent gross sales from the last seven days."
          icon={TrendingUp}
          label="Gross sales"
          value={formatCurrency(data.grossSales, currency)}
        />
        <MetricCard
          accent="success"
          helper="Orders included in the rolling report window."
          icon={CreditCard}
          label="Orders"
          value={formatNumber(data.totalOrders)}
        />
        <MetricCard
          accent="warning"
          helper="Average spend per order across the report window."
          icon={Users2}
          label="Average order"
          value={formatCurrency(data.averageOrderValue, currency)}
        />
        <MetricCard
          accent="danger"
          helper="Approximate value sitting in inventory on hand."
          icon={Boxes}
          label="Inventory cost"
          value={formatCurrency(data.inventoryCostTotal, currency)}
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card>
          <CardHeader>
            <CardTitle>Payment method breakdown</CardTitle>
            <CardDescription>
              A quick look at how guests are settling checks.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[320px]">
            {data.paymentBreakdown.length === 0 ? (
              <EmptyState
                className="h-full border-0 bg-transparent shadow-none"
                description="Populate `payments` or `orders.payment_method` to see channel mix here."
                icon={CreditCard}
                title="No payment data yet"
              />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.paymentBreakdown}>
                  <CartesianGrid stroke="#e7ded4" vertical={false} />
                  <XAxis
                    axisLine={false}
                    dataKey="method"
                    tickLine={false}
                    tick={{ fill: "#7a6d62", fontSize: 12 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#7a6d62", fontSize: 12 }}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 18,
                      borderColor: "#eaded2",
                    }}
                    formatter={(value: number) => formatCurrency(value, currency)}
                  />
                  <Bar dataKey="amount" fill="#c96e32" radius={[14, 14, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Staff performance</CardTitle>
            <CardDescription>
              Sales performance by staff member where staff-order linkage exists.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {data.staffPerformance.length === 0 ? (
              <EmptyState
                className="border-0 bg-transparent shadow-none"
                description="Link orders to `staff_member_id` to unlock sales attribution by team member."
                icon={Users2}
                title="Performance data pending"
              />
            ) : (
              <div className="space-y-4">
                {data.staffPerformance.map((entry, index) => (
                  <div
                    className="rounded-[24px] border border-border bg-white/70 p-4"
                    key={entry.staffMemberId}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">#{index + 1}</p>
                        <p className="font-semibold">{entry.name}</p>
                      </div>
                      <Badge variant="brand">{entry.ordersCount} orders</Badge>
                    </div>
                    <p className="mt-3 text-sm text-muted-foreground">
                      Sales contribution
                    </p>
                    <p className="mt-1 text-2xl font-semibold">
                      {formatCurrency(entry.salesAmount, currency)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Inventory cost overview</CardTitle>
          <CardDescription>
            A lightweight view into cost carried on shelf plus low stock risk.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="rounded-[28px] bg-brand-soft p-6">
            <p className="text-sm text-brand/80">On-hand inventory value</p>
            <p className="mt-3 text-4xl font-semibold text-brand">
              {formatCurrency(data.inventoryCostTotal, currency)}
            </p>
          </div>
          <div className="rounded-[28px] border border-border bg-white/75 p-6">
            <p className="text-sm text-muted-foreground">Low stock flagged items</p>
            <p className="mt-3 text-4xl font-semibold">{formatNumber(data.lowStockCount)}</p>
            <p className="mt-2 text-sm text-muted-foreground">
              These items are at or below their configured threshold.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

