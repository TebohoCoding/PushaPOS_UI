import type { AppRole } from "@/types";

import {
  canAccessKitchen,
  canAccessManager,
  canAccessStaff,
  getLandingPath,
  hasRole,
} from "@/lib/queries";

export {
  canAccessKitchen,
  canAccessManager,
  canAccessStaff,
  getLandingPath,
  hasRole,
};

export function getEffectiveRoles(
  roles: AppRole[],
  isAuthenticated: boolean,
): AppRole[] {
  if (roles.length > 0) {
    return roles;
  }

  return isAuthenticated ? ["Manager"] : [];
}

