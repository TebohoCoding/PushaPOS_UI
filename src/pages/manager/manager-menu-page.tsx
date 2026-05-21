import { Clock3, Plus, Search, Sparkles, UtensilsCrossed } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { getMenuCategories, getMenuItems } from "@/lib/queries";
import { formatCurrency } from "@/lib/utils";
import { useAuth } from "@/routes/auth-provider";
import type { MenuCategory, MenuItem } from "@/types";

export function ManagerMenuPage() {
  const { organisation } = useAuth();
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    void Promise.all([getMenuCategories(), getMenuItems()]).then(
      ([categoryRows, itemRows]) => {
        setCategories(categoryRows);
        setItems(itemRows);
      },
    );
  }, []);

  const categoryOptions = useMemo(() => {
    const derivedCategories =
      categories.length > 0
        ? categories
        : Array.from(
            new Map(
              items
                .filter((item) => item.categoryId || item.categoryName)
                .map((item) => [
                  item.categoryId || item.categoryName || item.id,
                  {
                    id: item.categoryId || item.categoryName || item.id,
                    name: item.categoryName || "Uncategorised",
                    description: "",
                    sortOrder: 0,
                  } satisfies MenuCategory,
                ]),
            ).values(),
          );

    return [{ id: "all", name: "All items", description: "", sortOrder: -1 }, ...derivedCategories];
  }, [categories, items]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesCategory =
        selectedCategoryId === "all" ||
        item.categoryId === selectedCategoryId ||
        item.categoryName ===
          categoryOptions.find((category) => category.id === selectedCategoryId)?.name;
      const matchesSearch =
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.description?.toLowerCase().includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [categoryOptions, items, search, selectedCategoryId]);

  const currency = organisation?.currency || "USD";

  return (
    <div className="space-y-6">
      <PageHeader
        actions={
          <>
            <Button size="lg" variant="secondary" onClick={() => toast.info("Menu import will be wired in next.")}>
              <Sparkles className="size-4" />
              Import menu
            </Button>
            <Button size="lg" onClick={() => toast.info("Item creation form is a UI placeholder for now.")}>
              <Plus className="size-4" />
              Add item
            </Button>
          </>
        }
        description="Browse menu structure by category, availability, prep time, and pricing."
        eyebrow="Menu management"
        title="Menu studio"
      />

      <Card>
        <CardContent className="grid gap-4 p-5 lg:grid-cols-[1fr_320px]">
          <div className="flex flex-wrap gap-2">
            {categoryOptions.map((category) => (
              <Button
                key={category.id}
                onClick={() => setSelectedCategoryId(category.id)}
                size="sm"
                variant={selectedCategoryId === category.id ? "brand" : "secondary"}
              >
                {category.name}
              </Button>
            ))}
          </div>
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-10"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search menu items"
              value={search}
            />
          </div>
        </CardContent>
      </Card>

      {filteredItems.length === 0 ? (
        <EmptyState
          description="Add rows to `menu_categories` and `menu_items`, or clear your current filters to see available menu items."
          icon={UtensilsCrossed}
          title="No menu items found"
        />
      ) : (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredItems.map((item) => (
            <Card key={item.id}>
              <CardContent className="space-y-5 p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                      {item.categoryName || "Menu item"}
                    </p>
                    <h2 className="mt-2 text-2xl font-semibold">{item.name}</h2>
                  </div>
                  <Badge variant={item.isAvailable ? "success" : "danger"}>
                    {item.isAvailable ? "Available" : "Unavailable"}
                  </Badge>
                </div>

                <div className="rounded-[26px] bg-brand-soft p-5">
                  <p className="text-sm text-brand/80">Base price</p>
                  <p className="mt-2 text-3xl font-semibold text-brand">
                    {formatCurrency(item.price, currency)}
                  </p>
                </div>

                <p className="min-h-12 text-sm text-muted-foreground">
                  {item.description || "No description yet."}
                </p>

                <div className="flex items-center justify-between rounded-2xl border border-border bg-white/70 px-4 py-3">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock3 className="size-4" />
                    Prep time
                  </div>
                  <p className="font-semibold">
                    {item.prepTimeMinutes ? `${item.prepTimeMinutes} min` : "Not set"}
                  </p>
                </div>

                <div className="flex gap-3">
                  <Button className="flex-1" variant="secondary" onClick={() => toast.info("Edit menu item form is coming next.")}>
                    Edit
                  </Button>
                  <Button className="flex-1" onClick={() => toast.info("Modifier wiring is queued for the next phase.")}>
                    View details
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </section>
      )}
    </div>
  );
}

