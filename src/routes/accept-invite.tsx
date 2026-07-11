import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { Loader2, Lock, ArrowRight, ShieldCheck } from "lucide-react";
import { motion } from "motion/react";
import { supabase } from "@/integrations/supabase/client";
import { Container } from "@/components/common/Container";
import { SuccessCheck } from "@/components/common/SuccessCheck";
import { notify } from "@/lib/notify";

const searchSchema = z.object({
  token: z.string().uuid().optional(),
});

export const Route = createFileRoute("/accept-invite")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Accept invitation — Abdul Ali Shebashram" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AcceptInvitePage,
});

type Status =
  | { kind: "loading" }
  | { kind: "invalid"; reason: string }
  | { kind: "no-session"; email: string }
  | { kind: "ready"; email: string; role: string }
  | { kind: "done"; role: string };

function AcceptInvitePage() {
  const { token } = Route.useSearch();
  const navigate = useNavigate();
  const [status, setStatus] = useState<Status>({ kind: "loading" });
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Verify token + email as soon as we know both the URL token and any session.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!token) {
        setStatus({ kind: "invalid", reason: "Missing or invalid invitation link." });
        return;
      }

      // Wait a tick for Supabase to hydrate the session from the magic-link URL fragment.
      const { data: sess } = await supabase.auth.getSession();
      const email = sess.session?.user.email;

      if (!email) {
        // No session yet — surface a friendly state. The email link normally hydrates one.
        setStatus({
          kind: "no-session",
          email: "",
        });
        return;
      }

      const { data, error } = await supabase.rpc("verify_invite", {
        _token: token,
        _email: email,
      });
      if (cancelled) return;
      if (error) {
        setStatus({ kind: "invalid", reason: error.message });
        return;
      }
      const row = Array.isArray(data) ? data[0] : data;
      if (!row || !row.valid) {
        setStatus({
          kind: "invalid",
          reason:
            "This invitation is invalid, expired, or does not match the signed-in email.",
        });
        return;
      }
      setStatus({ kind: "ready", email: row.email, role: row.role });
    })();
    return () => {
      cancelled = true;
    };
  }, [token]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords don't match.");
      return;
    }
    if (!token) return;
    setBusy(true);
    try {
      // 1) Update password on the already-signed-in session (magic-link).
      const { error: upErr } = await supabase.auth.updateUser({ password });
      if (upErr) throw upErr;

      // 2) Consume the invite → assigns the pre-configured role.
      const { data, error: acErr } = await supabase.rpc("accept_invite", { _token: token });
      if (acErr) throw acErr;
      const role = Array.isArray(data) ? data[0]?.assigned_role : (data as { assigned_role?: string })?.assigned_role;

      notify.success("Welcome aboard", `Role: ${role ?? "editor"}`);
      setStatus({ kind: "done", role: role ?? "editor" });
      setTimeout(() => navigate({ to: "/admin", replace: true }), 900);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="min-h-[80vh] py-16">
      <Container className="max-w-md">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="rounded-3xl border border-border/60 bg-canvas p-8 shadow-clay-sm sm:p-10"
        >
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />
            <p className="text-xs uppercase tracking-[0.22em] text-primary font-sans font-medium">
              Editor invitation
            </p>
          </div>

          {status.kind === "loading" && (
            <p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Verifying invitation…
            </p>
          )}

          {status.kind === "invalid" && (
            <>
              <h1 className="mt-3 font-editorial text-3xl">Invitation unavailable</h1>
              <p className="mt-2 text-sm text-muted-foreground">{status.reason}</p>
              <Link
                to="/auth"
                className="mt-6 inline-flex items-center gap-1 text-sm text-primary hover:underline"
              >
                Return to sign in →
              </Link>
            </>
          )}

          {status.kind === "no-session" && (
            <>
              <h1 className="mt-3 font-editorial text-3xl">Open the link from your email</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Please open this invitation from the email we sent — the link signs
                you in and unlocks this page.
              </p>
              <Link
                to="/auth"
                className="mt-6 inline-flex items-center gap-1 text-sm text-primary hover:underline"
              >
                Already have an account? Sign in →
              </Link>
            </>
          )}

          {status.kind === "ready" && (
            <>
              <h1 className="mt-3 font-editorial text-3xl leading-tight text-balance">
                Set your password
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Signing in as <strong>{status.email}</strong>. You will be granted the{" "}
                <strong>{status.role}</strong> role.
              </p>
              <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4" noValidate>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-foreground/80">New password</span>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type="password"
                      required
                      minLength={8}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-full border border-border/70 bg-alabaster/50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-primary focus:bg-canvas focus:ring-2 focus:ring-primary/20"
                      placeholder="••••••••"
                    />
                  </div>
                  <p className="mt-1.5 pl-1 text-xs text-muted-foreground">At least 8 characters.</p>
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-foreground/80">Confirm password</span>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type="password"
                      required
                      minLength={8}
                      autoComplete="new-password"
                      value={confirm}
                      onChange={(e) => setConfirm(e.target.value)}
                      className="w-full rounded-full border border-border/70 bg-alabaster/50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-primary focus:bg-canvas focus:ring-2 focus:ring-primary/20"
                      placeholder="••••••••"
                    />
                  </div>
                </label>

                {error && (
                  <p role="alert" className="rounded-2xl bg-destructive/10 px-4 py-2.5 text-sm text-destructive">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="group mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground shadow-editorial transition hover:bg-primary/90 disabled:opacity-60"
                >
                  {busy ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Activating…
                    </>
                  ) : (
                    <>
                      Activate account
                      <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden="true" />
                    </>
                  )}
                </button>
              </form>
            </>
          )}

          {status.kind === "done" && (
            <div className="mt-6 flex items-center gap-2 text-sm text-primary">
              <SuccessCheck /> Account activated — redirecting to the dashboard…
            </div>
          )}
        </motion.div>
      </Container>
    </section>
  );
}
