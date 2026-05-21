import { AlertTriangle, Boxes, Package2, Wallet } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getInventoryItems } from "@/lib/queries";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { useAuth } from "@/routes/auth-provider";
import type { InventoryItem } from "@/types";

export function ManagerInventoryPage() {
  const { organisation } = useAuth();
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);

  useEffect(() => {
    void getInventoryItems().then(setInventoryItems);
  }, []);

  const lowStockItems = inventoryItems.filter(
    (item) => item.currentQuantity <= item.lowStockThreshold,
  );
  const inventoryValue = useMemo(
    () =>
      inventoryItems.reduce(
        (sum, item) => sum + item.currentQuantity * item.costPerUnit,
        0,
      ),
    [inventoryItems],
  );
  const currency = organisation?.currency || "USD";

  return (
    <div className="space-y-6">
      <PageHeader
        actions={
          <Button size="lg" variant="secondary" onClick={() => toast.info("Stock adjustments will be added next.")}>
            <Package2 className="size-4" />
            New adjustment
          </Button>
        }
        description="Track on-hand levels, supplier context, reorder points, and cost exposure."
        eyebrow="Inventory operations"
        title="Inventory watch"
      />

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          { icon: Boxes, label: "Inventory items", value: formatNumber(inventoryItems.length) },
          { icon: AlertTriangle, label: "Low stock", value: formatNumber(lowStockItems.length) },
          { icon: Wallet, label: "Inventory value", value: formatCurrency(inventoryValue, currency) },
          {
            icon: Package2,
            label: "Suppliers tracked",
            value: formatNumber(
              new Set(inventoryItems.map((item) => item.supplier).filter(Boolean)).size,
            ),
          },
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

      <Card>
        <CardContent className="p-0">
          {inventoryItems.length === 0 ? (
            <div className="p-6">
              <EmptyState
                description="Inventory rows from `inventory_items` will populate here as soon as stock data is available."
                icon={Package2}
                title="No inventory items yet"
              />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead>Unit</TableHead>
                  <TableHead>Low stock threshold</TableHead>
                  <TableHead>Cost per unit</TableHead>
                  <TableHead>Supplier</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {inventoryItems.map((item) => {
                  const isLow = item.currentQuantity <= item.lowStockThreshold;
                  return (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div>
                          <p className="font-semibold">{item.name}</p>
                          <p className="text-sm text-muted-foreground">{item.sku || "No SKU"}</p>
                        </div>
                      </TableCell>
                      <TableCell className="font-semibold">
                        {formatNumber(item.currentQuantity)}
                      </TableCell>
                      <TableCell>{item.unitOfMeasure || "unit"}</TableCell>
                      <TableCell>{formatNumber(item.lowStockThreshold)}</TableCell>
                      <TableCell>{formatCurrency(item.costPerUnit, currency)}</TableCell>
                      <TableCell>{item.supplier || "Not set"}</TableCell>
                      <TableCell>
                        <Badge variant={isLow ? "danger" : "success"}>
                          {isLow ? "Low stock" : "Healthy"}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

