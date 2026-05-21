import { ChefHat, LayoutDashboard, LogOut, Store } from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";

import { AppLogo } from "@/components/layout/app-logo";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { canAccessKitchen, canAccessManager } from "@/lib/auth";
import { useAuth } from "@/routes/auth-provider";

export function POSLayout() {
  const { branch, effectiveRoles, organisation, signOut, staffProfile } = useAuth();

  return (
    <div className="min-h-screen bg-hero-wash px-4 py-4 sm:px-6 lg:px-8">
      <div className="mx-auto flex min-h-screen max-w-[1600px] flex-col gap-4">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-[30px] border border-white/70 bg-white/85 px-5 py-4 shadow-panel backdrop-blur-sm">
          <div className="flex items-center gap-4">
            <AppLogo
              brandColor={organisation?.brandColor}
              compact
              name={organisation?.name || "PushaPOS"}
              subtitle={branch?.name || "Service floor"}
            />
            <div className="hidden h-10 w-px bg-border md:block" />
            <div className="hidden md:block">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                Active branch
              </p>
              <p className="text-base font-semibold">
                {branch?.name || "Main Branch"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {canAccessManager(effectiveRoles) ? (
              <Button asChild size="sm" variant="secondary">
                <NavLink to="/manager/dashboard">
                  <LayoutDashboard className="size-4" />
                  Manager
                </NavLink>
              </Button>
            ) : null}
            {canAccessKitchen(effectiveRoles) ? (
              <Button asChild size="sm" variant="secondary">
                <NavLink to="/kitchen/kds">
                  <ChefHat className="size-4" />
                  Kitchen
                </NavLink>
              </Button>
            ) : null}
            <Badge variant="brand">
              <Store className="mr-1 size-3" />
              POS live
            </Badge>
            <div className="flex items-center gap-3 rounded-2xl border border-border bg-white/80 px-3 py-2">
              <Avatar className="size-10">
                <AvatarFallback label={staffProfile?.fullName} />
              </Avatar>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">
                  {staffProfile?.fullName || "Service Staff"}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {staffProfile?.email || "Ready on station"}
                </p>
              </div>
            </div>
            <Button size="icon" variant="secondary" onClick={() => void signOut()}>
              <LogOut className="size-4" />
            </Button>
          </div>
        </header>

        <main className="min-h-0 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

