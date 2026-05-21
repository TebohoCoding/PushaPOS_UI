import {
  Minus,
  Plus,
  Receipt,
  Search,
  ShoppingCart,
  Store,
  Timer,
  Trash2,
  UtensilsCrossed,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { getMenuCategories, getMenuItems } from "@/lib/queries";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { useAuth } from "@/routes/auth-provider";
import type { MenuCategory, MenuItem } from "@/types";

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  prepTimeMinutes?: number;
  categoryName?: string;
}

const orderTypes = ["Dine-in", "Takeaway", "Delivery"];

export function StaffPOSPage() {
  const { branch, organisation, staffProfile } = useAuth();
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState("all");
  const [search, setSearch] = useState("");
  const [orderType, setOrderType] = useState("Dine-in");
  const [cart, setCart] = useState<CartItem[]>([]);

  useEffect(() => {
    void Promise.all([getMenuCategories(), getMenuItems()]).then(
      ([categoryRows, itemRows]) => {
        setCategories(categoryRows);
        setItems(itemRows.filter((item) => item.isAvailable));
      },
    );
  }, []);

  const categoryOptions = useMemo(() => {
    const derived =
      categories.length > 0
        ? categories
        : Array.from(
            new Map(
              items.map((item) => [
                item.categoryId || item.categoryName || item.id,
                {
                  id: item.categoryId || item.categoryName || item.id,
                  name: item.categoryName || "House",
                  description: "",
                  sortOrder: 0,
                } satisfies MenuCategory,
              ]),
            ).values(),
          );

    return [{ id: "all", name: "All", description: "", sortOrder: -1 }, ...derived];
  }, [categories, items]);

  const visibleItems = useMemo(() => {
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
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = subtotal * 0.15;
  const total = subtotal + tax;

  function addToCart(item: MenuItem) {
    setCart((current) => {
      const existing = current.find((entry) => entry.id === item.id);

      if (existing) {
        return current.map((entry) =>
          entry.id === item.id
            ? { ...entry, quantity: entry.quantity + 1 }
            : entry,
        );
      }

      return [
        ...current,
        {
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: 1,
          prepTimeMinutes: item.prepTimeMinutes,
          categoryName: item.categoryName,
        },
      ];
    });
  }

  function updateQuantity(itemId: string, delta: number) {
    setCart((current) =>
      current
        .map((item) =>
          item.id === itemId ? { ...item, quantity: item.quantity + delta } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }

  function clearCart() {
    setCart([]);
  }

  function handlePlaceholderAction(label: string) {
    toast.info(`${label} will be connected to orders and payments next.`);
  }

  return (
    <div className="grid min-h-full gap-4 xl:grid-cols-[1.35fr_0.9fr]">
      <section className="flex min-h-[760px] flex-col gap-4 rounded-[32px] border border-white/70 bg-white/80 p-4 shadow-panel backdrop-blur-sm lg:p-5">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[28px] bg-brand-soft p-4 lg:p-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand/80">
              Live order builder
            </p>
            <h1 className="mt-2 font-display text-3xl tracking-tight text-brand">
              {branch?.name || "Branch POS"}
            </h1>
            <p className="mt-2 text-sm text-brand/80">
              {staffProfile?.fullName || "Service staff"} is taking this order.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {orderTypes.map((type) => (
              <Button
                key={type}
                onClick={() => setOrderType(type)}
                size="sm"
                variant={orderType === type ? "brand" : "secondary"}
              >
                {type}
              </Button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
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
              placeholder="Search menu"
              value={search}
            />
          </div>
        </div>

        {visibleItems.length === 0 ? (
          <EmptyState
            className="flex-1"
            description="Load menu rows in Supabase to start assembling live orders from the POS."
            icon={UtensilsCrossed}
            title="No POS items available"
          />
        ) : (
          <ScrollArea className="flex-1">
            <div className="grid gap-4 pb-2 sm:grid-cols-2 xl:grid-cols-3">
              {visibleItems.map((item) => (
                <button
                  className="group rounded-[28px] border border-border bg-white p-5 text-left shadow-sm transition-all hover:-translate-y-1 hover:border-brand/30 hover:shadow-glow"
                  key={item.id}
                  onClick={() => addToCart(item)}
                  type="button"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                        {item.categoryName || "Menu item"}
                      </p>
                      <h2 className="mt-2 text-2xl font-semibold leading-tight">{item.name}</h2>
                    </div>
                    <Badge variant="success">Available</Badge>
                  </div>
                  <p className="mt-4 min-h-10 text-sm text-muted-foreground">
                    {item.description || "Tap to add this item to the active order."}
                  </p>
                  <div className="mt-6 flex items-center justify-between rounded-[24px] bg-muted/40 px-4 py-3">
                    <div>
                      <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                        Price
                      </p>
                      <p className="mt-1 text-xl font-semibold text-brand">
                        {formatCurrency(item.price, currency)}
                      </p>
                    </div>
                    <div className="text-right text-sm text-muted-foreground">
                      <p className="flex items-center justify-end gap-1">
                        <Timer className="size-4" />
                        {item.prepTimeMinutes ? `${item.prepTimeMinutes} min` : "Quick serve"}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </ScrollArea>
        )}
      </section>

      <aside className="flex min-h-[760px] flex-col rounded-[32px] border border-white/70 bg-white/90 shadow-panel">
        <CardHeader className="border-b border-border/80">
          <div className="flex items-center justify-between gap-4">
            <div>
              <CardTitle className="text-2xl">Active cart</CardTitle>
              <p className="mt-2 text-sm text-muted-foreground">
                {orderType} order for {branch?.name || "the branch"}
              </p>
            </div>
            <Badge variant="brand">
              <Store className="mr-1 size-3" />
              {formatNumber(cart.reduce((sum, item) => sum + item.quantity, 0))} items
            </Badge>
          </div>
        </CardHeader>

        {cart.length === 0 ? (
          <div className="flex flex-1 items-center justify-center p-6">
            <EmptyState
              className="w-full border-0 bg-transparent shadow-none"
              description="Tap a menu item to start building the order. Quantity, subtotal, tax, and total will update immediately."
              icon={ShoppingCart}
              title="Cart is empty"
            />
          </div>
        ) : (
          <ScrollArea className="flex-1 px-4 py-4">
            <div className="space-y-3">
              {cart.map((item) => (
                <div
                  className="rounded-[26px] border border-border bg-white/80 p-4"
                  key={item.id}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold">{item.name}</p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {item.categoryName || "Menu item"} {item.prepTimeMinutes ? `• ${item.prepTimeMinutes} min` : ""}
                      </p>
                    </div>
                    <p className="font-semibold">{formatCurrency(item.price, currency)}</p>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center gap-2 rounded-2xl border border-border bg-muted/30 p-1">
                      <Button
                        onClick={() => updateQuantity(item.id, -1)}
                        size="icon"
                        type="button"
                        variant="ghost"
                      >
                        <Minus className="size-4" />
                      </Button>
                      <span className="min-w-8 text-center text-sm font-semibold">
                        {item.quantity}
                      </span>
                      <Button
                        onClick={() => updateQuantity(item.id, 1)}
                        size="icon"
                        type="button"
                        variant="ghost"
                      >
                        <Plus className="size-4" />
                      </Button>
                    </div>
                    <p className="text-lg font-semibold">
                      {formatCurrency(item.price * item.quantity, currency)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}

        <div className="space-y-4 border-t border-border/80 p-4">
          <div className="space-y-2 rounded-[26px] bg-muted/35 p-4">
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>Subtotal</span>
              <span>{formatCurrency(subtotal, currency)}</span>
            </div>
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>Tax (15%)</span>
              <span>{formatCurrency(tax, currency)}</span>
            </div>
            <div className="flex items-center justify-between text-lg font-semibold">
              <span>Total</span>
              <span>{formatCurrency(total, currency)}</span>
            </div>
          </div>

          <div className="grid gap-3">
            <Button
              disabled={cart.length === 0}
              onClick={() => handlePlaceholderAction("Send to kitchen")}
              size="xl"
            >
              <UtensilsCrossed className="size-4" />
              Send to Kitchen
            </Button>
            <Button
              disabled={cart.length === 0}
              onClick={() => handlePlaceholderAction("Pay")}
              size="xl"
              variant="secondary"
            >
              <Receipt className="size-4" />
              Pay
            </Button>
            <Button disabled={cart.length === 0} onClick={clearCart} size="lg" variant="ghost">
              <Trash2 className="size-4" />
              Clear cart
            </Button>
          </div>
        </div>
      </aside>
    </div>
  );
}

