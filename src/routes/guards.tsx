import { Navigate, Outlet, useLocation } from "react-router-dom";

import { LoadingScreen } from "@/components/ui/loading-screen";
import { canAccessKitchen, canAccessManager, canAccessStaff } from "@/lib/auth";
import { useAuth } from "@/routes/auth-provider";

type GuardScope = "manager" | "staff" | "kitchen";

function hasScopeAccess(scope: GuardScope, roles: ReturnType<typeof useAuth>["effectiveRoles"]) {
  if (scope === "manager") {
    return canAccessManager(roles);
  }

  if (scope === "staff") {
    return canAccessStaff(roles);
  }

  return canAccessKitchen(roles);
}

function ScopedRoute({ scope }: { scope: GuardScope }) {
  const { loading, isAuthenticated, effectiveRoles, landingPath } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingScreen label="Loading your restaurant workspace..." />;
  }

  if (!isAuthenticated) {
    return <Navigate replace to="/login" state={{ from: location.pathname }} />;
  }

  if (!hasScopeAccess(scope, effectiveRoles)) {
    return <Navigate replace to={landingPath} />;
  }

  return <Outlet />;
}

export function PublicOnlyRoute() {
  const { loading, isAuthenticated, landingPath } = useAuth();

  if (loading) {
    return <LoadingScreen label="Preparing sign in..." />;
  }

  if (isAuthenticated) {
    return <Navigate replace to={landingPath} />;
  }

  return <Outlet />;
}

export function RoleLandingRedirect() {
  const { loading, isAuthenticated, landingPath } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <Navigate replace to={isAuthenticated ? landingPath : "/login"} />
  );
}

export function ManagerRoute() {
  return <ScopedRoute scope="manager" />;
}

export function StaffRoute() {
  return <ScopedRoute scope="staff" />;
}

export function KitchenRoute() {
  return <ScopedRoute scope="kitchen" />;
}

