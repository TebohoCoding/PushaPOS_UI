import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import { AppShell } from "@/components/layout/app-shell";
import { KitchenLayout } from "@/components/layout/kitchen-layout";
import { POSLayout } from "@/components/layout/pos-layout";
import { KitchenKDSPage } from "@/pages/kitchen/kitchen-kds-page";
import { LoginPage } from "@/pages/auth/login-page";
import { ManagerDashboardPage } from "@/pages/manager/manager-dashboard-page";
import { ManagerFloorPage } from "@/pages/manager/manager-floor-page";
import { ManagerInventoryPage } from "@/pages/manager/manager-inventory-page";
import { ManagerMenuPage } from "@/pages/manager/manager-menu-page";
import { ManagerReportsPage } from "@/pages/manager/manager-reports-page";
import { ManagerStaffPage } from "@/pages/manager/manager-staff-page";
import { StaffPOSPage } from "@/pages/staff/staff-pos-page";
import {
  KitchenRoute,
  ManagerRoute,
  PublicOnlyRoute,
  RoleLandingRedirect,
  StaffRoute,
} from "@/routes/guards";

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PublicOnlyRoute />}>
          <Route path="/login" element={<LoginPage />} />
        </Route>

        <Route path="/" element={<RoleLandingRedirect />} />

        <Route element={<ManagerRoute />}>
          <Route element={<AppShell />}>
            <Route path="/manager/dashboard" element={<ManagerDashboardPage />} />
            <Route path="/manager/floor" element={<ManagerFloorPage />} />
            <Route path="/manager/menu" element={<ManagerMenuPage />} />
            <Route path="/manager/inventory" element={<ManagerInventoryPage />} />
            <Route path="/manager/staff" element={<ManagerStaffPage />} />
            <Route path="/manager/reports" element={<ManagerReportsPage />} />
          </Route>
        </Route>

        <Route element={<StaffRoute />}>
          <Route element={<POSLayout />}>
            <Route path="/staff/pos" element={<StaffPOSPage />} />
          </Route>
        </Route>

        <Route element={<KitchenRoute />}>
          <Route element={<KitchenLayout />}>
            <Route path="/kitchen/kds" element={<KitchenKDSPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate replace to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

