import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { Loader2, Lock, ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Container } from "@/components/common/Container";

const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(72, "Password must be less than 72 characters");

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Reset password — Abdul Ali Shebashram" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    // Supabase parses the recovery hash and fires PASSWORD_RECOVERY.
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setReady(true);
    });
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) setReady(true);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const parsed = passwordSchema.safeParse(password);
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      setSuccess("Password updated. Redirecting to sign in…");
      await supabase.auth.signOut();
      setTimeout(() => navigate({ to: "/auth", replace: true }), 1400);
    } catch (err) {
      const msg = (err as Error).message;
      const m = msg.toLowerCase();
      if (m.includes("rate") || m.includes("too many") || m.includes("429")) {
        setError(
          "Too many attempts. For your security, please wait a few minutes before trying again.",
        );
      } else {
        setError(msg);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="min-h-[80vh] py-16">
      <Container className="max-w-md">
        <div className="rounded-3xl border border-border/60 bg-canvas p-8 shadow-clay-sm sm:p-10">
          <p className="text-xs uppercase tracking-[0.22em] text-primary font-sans font-medium">
            Reset password
          </p>
          <h1 className="mt-3 font-editorial text-3xl leading-tight text-balance">
            Choose a new password.
          </h1>
          <p className="mt-2 text-sm text-muted-foreground text-pretty">
            {ready
              ? "Enter a new password for your editor account."
              : "Open this page from the password reset link in your email."}
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-8 flex flex-col gap-4">
            <div>
              <label htmlFor="new-password" className="mb-1.5 block text-xs font-medium text-foreground/80">
                New password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <input
                  id="new-password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={!ready || busy}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? "reset-error" : "reset-hint"}
                  className="w-full rounded-full border border-border/70 bg-alabaster/50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-primary focus:bg-canvas focus:ring-2 focus:ring-primary/20 disabled:opacity-60"
                  placeholder="••••••••"
                />
              </div>
              <p id="reset-hint" className="mt-1.5 pl-1 text-xs text-muted-foreground">
                At least 8 characters.
              </p>
            </div>
            <div>
              <label htmlFor="confirm-password" className="mb-1.5 block text-xs font-medium text-foreground/80">
                Confirm password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <input
                  id="confirm-password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  disabled={!ready || busy}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? "reset-error" : undefined}
                  className="w-full rounded-full border border-border/70 bg-alabaster/50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-primary focus:bg-canvas focus:ring-2 focus:ring-primary/20 disabled:opacity-60"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {error ? (
              <p id="reset-error" role="alert" aria-live="assertive" className="rounded-2xl bg-destructive/10 px-4 py-2.5 text-sm text-destructive">
                {error}
              </p>
            ) : null}
            {success ? (
              <p role="status" aria-live="polite" className="rounded-2xl bg-primary/10 px-4 py-2.5 text-sm text-primary">
                {success}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={busy || !ready}
              aria-busy={busy}
              className="group mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground shadow-editorial transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Updating…</span>
                </>
              ) : (
                <>
                  Update password
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden="true" />
                </>
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-xs text-muted-foreground">
            <Link to="/auth" className="hover:text-foreground">
              ← Back to sign in
            </Link>
          </p>
        </div>
      </Container>
    </section>
  );
}
