import { DoorClosed, MapPinned, Users, Waves } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { getTables } from "@/lib/queries";
import { useAuth } from "@/routes/auth-provider";
import type { RestaurantTable } from "@/types";

const statusVariantMap: Record<
  RestaurantTable["status"],
  {
    badge: "brand" | "success" | "warning" | "danger" | "outline";
    card: string;
  }
> = {
  available: {
    badge: "success",
    card: "border-success/20 bg-success/5",
  },
  occupied: {
    badge: "brand",
    card: "border-brand/20 bg-brand/5",
  },
  reserved: {
    badge: "warning",
    card: "border-warning/20 bg-warning/5",
  },
  cleaning: {
    badge: "outline",
    card: "border-slate-300 bg-slate-50",
  },
  out_of_service: {
    badge: "danger",
    card: "border-danger/20 bg-danger/5",
  },
};

export function ManagerFloorPage() {
  const { branch } = useAuth();
  const [tables, setTables] = useState<RestaurantTable[]>([]);
  const [selectedTable, setSelectedTable] = useState<RestaurantTable | null>(null);

  useEffect(() => {
    void getTables().then(setTables);
  }, []);

  const summary = useMemo(
    () => ({
      total: tables.length,
      occupied: tables.filter((table) => table.status === "occupied").length,
      available: tables.filter((table) => table.status === "available").length,
      reserved: tables.filter((table) => table.status === "reserved").length,
    }),
    [tables],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        actions={
          <>
            <Badge variant="brand">{branch?.name || "Main Branch"}</Badge>
            <Badge variant="outline">{summary.total} tables loaded</Badge>
          </>
        }
        description="A clean visual map of table readiness, occupancy, and upcoming reservations."
        eyebrow="Floor management"
        title="Dining room view"
      />

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Total tables", value: summary.total, icon: DoorClosed },
          { label: "Available", value: summary.available, icon: Waves },
          { label: "Occupied", value: summary.occupied, icon: Users },
          { label: "Reserved", value: summary.reserved, icon: MapPinned },
        ].map(({ icon: Icon, label, value }) => (
          <Card key={label}>
            <CardContent className="flex items-center justify-between p-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  {label}
                </p>
                <p className="mt-3 text-3xl font-semibold">{value}</p>
              </div>
              <div className="rounded-2xl bg-brand-soft p-3 text-brand">
                <Icon className="size-5" />
              </div>
            </CardContent>
          </Card>
        ))}
      </section>

      {tables.length === 0 ? (
        <EmptyState
          description="Once rows are available in `restaurant_tables`, each table will appear here with live service status."
          icon={DoorClosed}
          title="No tables yet"
        />
      ) : (
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {tables.map((table) => {
            const statusStyle = statusVariantMap[table.status];
            return (
              <button
                className={`group rounded-[28px] border p-6 text-left shadow-panel transition-all hover:-translate-y-1 hover:shadow-glow ${statusStyle.card}`}
                key={table.id}
                onClick={() => setSelectedTable(table)}
                type="button"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                      {table.tableNumber || "Table"}
                    </p>
                    <h2 className="mt-3 text-2xl font-semibold">{table.name}</h2>
                  </div>
                  <Badge variant={statusStyle.badge}>{table.status.replace(/_/g, " ")}</Badge>
                </div>
                <div className="mt-8 flex items-center justify-between rounded-[22px] bg-white/75 px-4 py-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                      Capacity
                    </p>
                    <p className="mt-1 font-semibold">{table.capacity} guests</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                      Area
                    </p>
                    <p className="mt-1 font-semibold">{table.area || "Main floor"}</p>
                  </div>
                </div>
              </button>
            );
          })}
        </section>
      )}

      <Sheet onOpenChange={(open) => !open && setSelectedTable(null)} open={Boolean(selectedTable)}>
        <SheetContent className="surface-gradient border-l-white/70 sm:max-w-xl">
          {selectedTable ? (
            <>
              <SheetHeader>
                <Badge variant={statusVariantMap[selectedTable.status].badge}>
                  {selectedTable.status.replace(/_/g, " ")}
                </Badge>
                <SheetTitle className="mt-3 font-display text-4xl">
                  {selectedTable.name}
                </SheetTitle>
                <SheetDescription>
                  Capacity {selectedTable.capacity} guests {selectedTable.area ? `• ${selectedTable.area}` : ""}
                </SheetDescription>
              </SheetHeader>

              <div className="grid gap-4">
                <Card className="bg-white/80">
                  <CardContent className="space-y-3 p-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                      Table details
                    </p>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="rounded-2xl bg-muted/50 p-4">
                        <p className="text-muted-foreground">Table number</p>
                        <p className="mt-1 font-semibold">
                          {selectedTable.tableNumber || "Unassigned"}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-muted/50 p-4">
                        <p className="text-muted-foreground">Current area</p>
                        <p className="mt-1 font-semibold">{selectedTable.area || "Main floor"}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-white/80">
                  <CardContent className="space-y-3 p-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                      Current order
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Live order details will appear here once table-order linking is connected.
                    </p>
                    <div className="rounded-2xl border border-dashed border-border bg-white/60 p-4 text-sm text-muted-foreground">
                      Placeholder for guest count, active check total, assigned server, and course progress.
                    </div>
                  </CardContent>
                </Card>
              </div>

              <SheetFooter>
                <Button size="lg" variant="secondary">
                  Open active order
                </Button>
                <Button size="lg">Seat new guests</Button>
              </SheetFooter>
            </>
          ) : null}
        </SheetContent>
      </Sheet>
    </div>
  );
}

