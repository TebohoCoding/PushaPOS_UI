import type { Session } from "@supabase/supabase-js";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { getEffectiveRoles, getLandingPath } from "@/lib/auth";
import {
  getBranch,
  getCurrentSession,
  getCurrentStaffProfile,
  getCurrentUserRoles,
} from "@/lib/queries";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import type { AppRole, Branch, Organisation, StaffMember } from "@/types";
import { getOrganisation } from "@/lib/queries";

interface AuthContextValue {
  session: Session | null;
  loading: boolean;
  isAuthenticated: boolean;
  staffProfile: StaffMember | null;
  roles: AppRole[];
  effectiveRoles: AppRole[];
  organisation: Organisation | null;
  branch: Branch | null;
  usedRoleFallback: boolean;
  landingPath: string;
  signIn: (
    email: string,
    password: string,
  ) => Promise<{ error?: string; landingPath?: string }>;
  signOut: () => Promise<void>;
  refreshAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [staffProfile, setStaffProfile] = useState<StaffMember | null>(null);
  const [roles, setRoles] = useState<AppRole[]>([]);
  const [organisation, setOrganisation] = useState<Organisation | null>(null);
  const [branch, setBranch] = useState<Branch | null>(null);

  const resolveAuth = useCallback(async (incomingSession?: Session | null) => {
    setLoading(true);

    const activeSession = incomingSession ?? (await getCurrentSession());

    if (!activeSession) {
      setSession(null);
      setStaffProfile(null);
      setRoles([]);
      setOrganisation(null);
      setBranch(null);
      setLoading(false);
      return {
        effectiveRoles: [] as AppRole[],
        landingPath: "/login",
      };
    }

    setSession(activeSession);

    const profile = await getCurrentStaffProfile();
    const resolvedRoles = await getCurrentUserRoles(profile);
    const [resolvedOrganisation, resolvedBranch] = await Promise.all([
      getOrganisation(profile),
      getBranch(profile),
    ]);

    setStaffProfile(profile);
    setRoles(resolvedRoles);
    setOrganisation(resolvedOrganisation);
    setBranch(resolvedBranch);
    setLoading(false);

    const effectiveRoles = getEffectiveRoles(resolvedRoles, true);

    return {
      effectiveRoles,
      landingPath: getLandingPath(effectiveRoles),
    };
  }, []);

  useEffect(() => {
    void resolveAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      void resolveAuth(nextSession);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [resolveAuth]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      if (!isSupabaseConfigured) {
        return {
          error:
            "Supabase environment variables are missing. Add them before signing in.",
        };
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return { error: error.message };
      }

      const resolved = await resolveAuth(data.session ?? null);
      return { landingPath: resolved.landingPath };
    },
    [resolveAuth],
  );

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setSession(null);
    setStaffProfile(null);
    setRoles([]);
    setOrganisation(null);
    setBranch(null);
  }, []);

  const refreshAuth = useCallback(async () => {
    await resolveAuth();
  }, [resolveAuth]);

  const effectiveRoles = useMemo(
    () => getEffectiveRoles(roles, Boolean(session)),
    [roles, session],
  );
  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      loading,
      isAuthenticated: Boolean(session),
      staffProfile,
      roles,
      effectiveRoles,
      organisation,
      branch,
      usedRoleFallback: Boolean(session) && roles.length === 0,
      landingPath: getLandingPath(effectiveRoles),
      signIn,
      signOut,
      refreshAuth,
    }),
    [
      branch,
      effectiveRoles,
      loading,
      organisation,
      refreshAuth,
      roles,
      session,
      signIn,
      signOut,
      staffProfile,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
}

