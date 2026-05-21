import { ArrowRight, LockKeyhole, ShieldCheck, Store, UserRound } from "lucide-react";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { AppLogo } from "@/components/layout/app-logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { isSupabaseConfigured } from "@/lib/supabase";
import { useAuth } from "@/routes/auth-provider";

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const from = (location.state as { from?: string } | null)?.from;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);

    const result = await signIn(email, password);

    if (result.error) {
      toast.error(result.error);
      setSubmitting(false);
      return;
    }

    toast.success("Welcome back. Workspace is ready.");
    navigate(from && from !== "/login" ? from : result.landingPath || "/manager/dashboard", {
      replace: true,
    });
    setSubmitting(false);
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-hero-wash px-4 py-6 sm:px-6 lg:px-8">
      <div className="absolute inset-0 soft-grid opacity-40" />
      <div className="relative mx-auto grid min-h-[calc(100vh-3rem)] max-w-[1380px] gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="surface-gradient hidden rounded-[40px] border border-white/70 p-10 shadow-panel lg:flex lg:flex-col lg:justify-between">
          <div className="space-y-10">
            <AppLogo name="PushaPOS" subtitle="White-label restaurant OS" />
            <div className="space-y-6">
              <Badge variant="brand">Client demo workspace</Badge>
              <div className="space-y-4">
                <h1 className="max-w-xl font-display text-5xl tracking-tight text-foreground xl:text-6xl">
                  A polished restaurant POS your client can click through today.
                </h1>
                <p className="max-w-xl text-lg text-muted-foreground">
                  Sign in to explore management reporting, live floor visibility, a touch-first
                  order builder, and a production-ready kitchen display workflow.
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {[
              {
                icon: Store,
                title: "Manager visibility",
                description: "Sales, stock, staffing, and service performance at a glance.",
              },
              {
                icon: UserRound,
                title: "Fast service flow",
                description: "Large-touch ordering UI ready for cashier and server demos.",
              },
              {
                icon: ShieldCheck,
                title: "Role-aware entry",
                description: "Supabase Auth plus role routing across manager, POS, and KDS views.",
              },
            ].map(({ description, icon: Icon, title }) => (
              <Card className="bg-white/80" key={title}>
                <CardContent className="space-y-4 p-6">
                  <div className="flex size-12 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                    <Icon className="size-5" />
                  </div>
                  <div className="space-y-2">
                    <h2 className="font-semibold">{title}</h2>
                    <p className="text-sm text-muted-foreground">{description}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section className="flex items-center justify-center">
          <Card className="w-full max-w-xl overflow-hidden bg-white/90">
            <div className="bg-brand-soft px-6 py-5">
              <Badge variant="brand">Secure sign in</Badge>
            </div>
            <CardHeader className="space-y-3 pb-2">
              <CardTitle className="font-display text-4xl">Welcome back</CardTitle>
              <CardDescription>
                Use your Supabase Auth email and password to enter the workspace.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {!isSupabaseConfigured ? (
                <div className="rounded-[24px] border border-warning/20 bg-warning/10 p-4 text-sm text-warning">
                  Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` before testing live
                  authentication.
                </div>
              ) : null}

              <form className="space-y-4" onSubmit={handleSubmit}>
                <div className="space-y-2">
                  <label className="text-sm font-medium" htmlFor="email">
                    Email
                  </label>
                  <Input
                    autoComplete="email"
                    id="email"
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="manager@restaurant.com"
                    type="email"
                    value={email}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium" htmlFor="password">
                    Password
                  </label>
                  <Input
                    autoComplete="current-password"
                    id="password"
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Enter your password"
                    type="password"
                    value={password}
                  />
                </div>

                <Button className="w-full" disabled={submitting} size="xl" type="submit">
                  <LockKeyhole className="size-4" />
                  {submitting ? "Signing in..." : "Sign in"}
                  {!submitting ? <ArrowRight className="size-4" /> : null}
                </Button>
              </form>

              <div className="rounded-[24px] border border-border bg-muted/40 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  Demo note
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Role-based redirects are resolved from `staff_members`, `staff_roles`, and
                  `roles`, with a manager preview fallback if assignments are still being seeded.
                </p>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}

