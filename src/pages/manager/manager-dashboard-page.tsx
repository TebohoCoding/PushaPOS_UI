import {
  AlertTriangle,
  ChartBarStacked,
  ClipboardList,
  DollarSign,
  Receipt,
} from "lucide-react";
import { useEffect, useState } from "react";

import { MetricCard } from "@/components/dashboard/metric-card";
import { SalesHourChart } from "@/components/dashboard/sales-hour-chart";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getDashboardSnapshot } from "@/lib/queries";
import { formatCurrency, formatDateTime, formatNumber } from "@/lib/utils";
import { useAuth } from "@/routes/auth-provider";
import type { DashboardSnapshot } from "@/types";

export function ManagerDashboardPage() {
  const { branch, organisation } = useAuth();
  const [snapshot, setSnapshot] = useState<DashboardSnapshot | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      const data = await getDashboardSnapshot();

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
    return <LoadingScreen label="Loading dashboard metrics..." />;
  }

  const currency = organisation?.currency || "USD";
  const data = snapshot ?? {
    todaySales: 0,
    openOrders: 0,
    averageOrderValue: 0,
    lowStockItems: [],
    salesByHour: [],
    topSellingItems: [],
    recentOrders: [],
  };

  return (
    <div className="space-y-6">
      <PageHeader
        actions={
          <>
            <Badge variant="brand">Live from {branch?.name || "your branch"}</Badge>
            <Badge variant="outline">Client demo mode</Badge>
          </>
        }
        description="A premium operating view of sales, service, and stock health for the current restaurant branch."
        eyebrow="Manager overview"
        title="Restaurant pulse"
      />

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          accent="brand"
          helper="Total captured from today's orders."
          icon={DollarSign}
          label="Today's sales"
          value={formatCurrency(data.todaySales, currency)}
        />
        <MetricCard
          accent="success"
          helper="Orders still active across the floor."
          icon={ClipboardList}
          label="Open orders"
          value={formatNumber(data.openOrders)}
        />
        <MetricCard
          accent="warning"
          helper="Average guest spend from today's orders."
          icon={Receipt}
          label="Average order"
          value={formatCurrency(data.averageOrderValue, currency)}
        />
        <MetricCard
          accent="danger"
          helper="Inventory items at or below reorder level."
          icon={AlertTriangle}
          label="Low stock items"
          value={formatNumber(data.lowStockItems.length)}
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.4fr_0.8fr]">
        <SalesHourChart currency={currency} data={data.salesByHour} />

        <Card>
          <CardHeader>
            <CardTitle>Top-selling items</CardTitle>
            <CardDescription>
              High-performing menu items based on current order item activity.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {data.topSellingItems.length === 0 ? (
              <EmptyState
                className="border-0 bg-transparent shadow-none"
                description="Top sellers will appear once order items are flowing into Supabase."
                icon={ChartBarStacked}
                title="No item sales yet"
              />
            ) : (
              <div className="space-y-4">
                {data.topSellingItems.map((item, index) => (
                  <div
                    className="flex items-center justify-between rounded-[24px] border border-border bg-white/70 p-4"
                    key={item.name}
                  >
                    <div>
                      <p className="text-sm text-muted-foreground">#{index + 1}</p>
                      <p className="font-semibold">{item.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">{item.quantity} sold</p>
                      <p className="text-sm text-muted-foreground">
                        {formatCurrency(item.sales, currency)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <CardHeader>
            <CardTitle>Recent orders</CardTitle>
            <CardDescription>
              Latest order activity from the branch.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {data.recentOrders.length === 0 ? (
              <EmptyState
                description="Once orders land in the `orders` table, the latest service activity will appear here."
                icon={ClipboardList}
                title="No recent orders"
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Table</TableHead>
                    <TableHead>Time</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.recentOrders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-semibold">{order.orderNumber}</TableCell>
                      <TableCell>
                        <Badge variant={order.status.toLowerCase() === "ready" ? "success" : "brand"}>
                          {order.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{order.orderType || "Dine-in"}</TableCell>
                      <TableCell>{order.tableName || "Walk-in"}</TableCell>
                      <TableCell>{formatDateTime(order.createdAt)}</TableCell>
                      <TableCell className="text-right font-semibold">
                        {formatCurrency(order.totalAmount, currency)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Low stock watchlist</CardTitle>
            <CardDescription>
              Critical items that need replenishment attention.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {data.lowStockItems.length === 0 ? (
              <EmptyState
                className="border-0 bg-transparent shadow-none"
                description="Inventory thresholds are healthy right now, or stock data is still being seeded."
                icon={AlertTriangle}
                title="No low stock alerts"
              />
            ) : (
              <div className="space-y-3">
                {data.lowStockItems.map((item) => (
                  <div
                    className="flex items-center justify-between rounded-[24px] border border-border bg-white/70 p-4"
                    key={item.id}
                  >
                    <div>
                      <p className="font-semibold">{item.name}</p>
                      <p className="text-sm text-muted-foreground">
                        Threshold {item.lowStockThreshold} {item.unitOfMeasure || "units"}
                      </p>
                    </div>
                    <Badge variant="danger">
                      {item.currentQuantity} {item.unitOfMeasure || "units"}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

