import { LayoutDashboard, LogOut, Store, UtensilsCrossed } from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";

import { AppLogo } from "@/components/layout/app-logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { canAccessManager, canAccessStaff } from "@/lib/auth";
import { useAuth } from "@/routes/auth-provider";

export function KitchenLayout() {
  const { branch, effectiveRoles, organisation, signOut } = useAuth();

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-4 sm:px-6 lg:px-8">
      <div className="mx-auto flex min-h-screen max-w-[1680px] flex-col gap-4">
        <header className="surface-gradient flex flex-wrap items-center justify-between gap-4 rounded-[30px] border border-white/70 px-5 py-4 shadow-panel">
          <div className="flex items-center gap-4">
            <AppLogo
              brandColor={organisation?.brandColor}
              compact
              name={organisation?.name || "PushaPOS"}
              subtitle="Kitchen Display"
            />
            <div className="hidden h-10 w-px bg-border md:block" />
            <div className="hidden md:block">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                Production line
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
            {canAccessStaff(effectiveRoles) ? (
              <Button asChild size="sm" variant="secondary">
                <NavLink to="/staff/pos">
                  <Store className="size-4" />
                  POS
                </NavLink>
              </Button>
            ) : null}
            <Badge variant="brand">
              <UtensilsCrossed className="mr-1 size-3" />
              KDS focus
            </Badge>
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

