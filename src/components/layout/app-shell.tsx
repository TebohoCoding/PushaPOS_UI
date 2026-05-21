import {
  ClipboardList,
  DoorClosed,
  LayoutDashboard,
  Menu as MenuIcon,
  Package2,
  PanelLeftOpen,
  ReceiptText,
  Soup,
  Users2,
  UtensilsCrossed,
} from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";

import { AppLogo } from "@/components/layout/app-logo";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { canAccessKitchen, canAccessStaff } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { useAuth } from "@/routes/auth-provider";

const managerItems = [
  {
    label: "Dashboard",
    to: "/manager/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Floor",
    to: "/manager/floor",
    icon: DoorClosed,
  },
  {
    label: "Menu",
    to: "/manager/menu",
    icon: UtensilsCrossed,
  },
  {
    label: "Inventory",
    to: "/manager/inventory",
    icon: Package2,
  },
  {
    label: "Staff",
    to: "/manager/staff",
    icon: Users2,
  },
  {
    label: "Reports",
    to: "/manager/reports",
    icon: ReceiptText,
  },
];

export function AppShell() {
  const {
    branch,
    effectiveRoles,
    organisation,
    roles,
    signOut,
    staffProfile,
    usedRoleFallback,
  } = useAuth();

  const secondaryItems = [
    canAccessStaff(effectiveRoles)
      ? {
          label: "POS",
          to: "/staff/pos",
          icon: ClipboardList,
        }
      : null,
    canAccessKitchen(effectiveRoles)
      ? {
          label: "Kitchen",
          to: "/kitchen/kds",
          icon: Soup,
        }
      : null,
  ].filter(Boolean) as Array<{
    label: string;
    to: string;
    icon: typeof LayoutDashboard;
  }>;

  const roleLabel = roles.length > 0 ? roles.join(" • ") : "Manager preview";

  const navigation = (
    <div className="flex h-full flex-col gap-6">
      <div className="rounded-[28px] border border-white/60 bg-white/90 p-5 shadow-panel">
        <AppLogo
          brandColor={organisation?.brandColor}
          name={organisation?.name || "PushaPOS"}
          subtitle={branch?.name || "Restaurant OS"}
        />
        <div className="mt-5 rounded-[24px] bg-brand-soft p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
            Active workspace
          </p>
          <p className="mt-2 text-lg font-semibold text-foreground">
            {branch?.name || "Main Branch"}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {branch?.address || "Branch details will appear from Supabase."}
          </p>
        </div>
      </div>

      <div className="rounded-[28px] border border-white/60 bg-white/80 p-4 shadow-panel">
        <p className="px-3 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          Management
        </p>
        <nav className="mt-3 space-y-1">
          {managerItems.map(({ icon: Icon, label, to }) => (
            <NavLink
              key={to}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-medium text-muted-foreground transition-all hover:bg-muted/70 hover:text-foreground",
                  isActive && "bg-primary text-primary-foreground shadow-sm",
                )
              }
              to={to}
            >
              <Icon className="size-4" />
              {label}
            </NavLink>
          ))}
        </nav>

        {secondaryItems.length > 0 ? (
          <>
            <p className="mt-6 px-3 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Operations
            </p>
            <nav className="mt-3 space-y-1">
              {secondaryItems.map(({ icon: Icon, label, to }) => (
                <NavLink
                  key={to}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-medium text-muted-foreground transition-all hover:bg-muted/70 hover:text-foreground",
                      isActive && "bg-primary text-primary-foreground shadow-sm",
                    )
                  }
                  to={to}
                >
                  <Icon className="size-4" />
                  {label}
                </NavLink>
              ))}
            </nav>
          </>
        ) : null}
      </div>

      <div className="rounded-[28px] border border-white/60 bg-white/85 p-4 shadow-panel">
        <div className="flex items-center gap-3">
          <Avatar>
            <AvatarFallback label={staffProfile?.fullName} />
          </Avatar>
          <div className="min-w-0">
            <p className="truncate font-semibold">{staffProfile?.fullName || "Restaurant Manager"}</p>
            <p className="truncate text-sm text-muted-foreground">
              {staffProfile?.email || "Signed in user"}
            </p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Badge variant="brand">{roleLabel}</Badge>
          {usedRoleFallback ? (
            <Badge variant="warning">Role sync pending</Badge>
          ) : null}
        </div>
        <Button className="mt-4 w-full" variant="secondary" onClick={() => void signOut()}>
          Sign out
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-hero-wash">
      <div className="mx-auto flex min-h-screen max-w-[1600px] gap-6 px-4 py-4 sm:px-6 lg:px-8">
        <aside className="hidden w-[320px] shrink-0 lg:block">
          <ScrollArea className="h-[calc(100vh-2rem)] pr-2">{navigation}</ScrollArea>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <div className="flex items-center justify-between rounded-[28px] border border-white/70 bg-white/80 px-5 py-4 shadow-panel backdrop-blur-sm lg:hidden">
            <AppLogo
              brandColor={organisation?.brandColor}
              compact
              name={organisation?.name || "PushaPOS"}
              subtitle={branch?.name || "Restaurant OS"}
            />
            <Sheet>
              <SheetTrigger asChild>
                <Button size="icon" variant="secondary">
                  <PanelLeftOpen className="size-5" />
                </Button>
              </SheetTrigger>
              <SheetContent className="surface-gradient border-l-white/60" side="left">
                <SheetHeader>
                  <SheetTitle>Workspace navigation</SheetTitle>
                </SheetHeader>
                <div className="mt-6 h-full">{navigation}</div>
              </SheetContent>
            </Sheet>
          </div>

          {usedRoleFallback ? (
            <div className="rounded-[24px] border border-warning/20 bg-warning/10 px-5 py-4 text-sm text-warning">
              No explicit staff role assignment was resolved from the database yet, so the
              app is using a manager preview role to keep the demo navigable.
            </div>
          ) : null}

          <main className="min-w-0 flex-1">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}

