import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { Loader2, Mail, Lock, ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Container } from "@/components/common/Container";

type Mode = "signin" | "signup" | "forgot";

const emailSchema = z
  .string()
  .trim()
  .min(1, "Email is required.")
  .email("Enter a valid email address.")
  .max(255, "Email is too long.");

const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters.")
  .max(72, "Password must be less than 72 characters.");

const signinPasswordSchema = z
  .string()
  .min(1, "Password is required.")
  .max(72, "Password must be less than 72 characters.");

const searchSchema = z.object({
  redirect: z.string().optional(),
  mode: z.enum(["signin", "signup", "forgot"]).optional(),
  message: z.string().optional(),
});

export const Route = createFileRoute("/auth")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Sign in — Abdul Ali Shebashram" },
      {
        name: "description",
        content:
          "Sign in to the Abdul Ali Shebashram content administration area.",
      },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AuthPage,
});

function friendlyAuthError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login")) return "Incorrect email or password.";
  if (m.includes("email not confirmed"))
    return "Please confirm your email address before signing in.";
  if (m.includes("user already registered"))
    return "An account with this email already exists.";
  if (m.includes("rate limit"))
    return "Too many attempts. Please wait a moment and try again.";
  return message;
}

function AuthPage() {
  const navigate = useNavigate();
  const search = Route.useSearch();
  const [mode, setMode] = useState<Mode>(search.mode ?? "signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [message, setMessage] = useState<
    { type: "success" | "error" | "info"; text: string } | null
  >(
    search.message ? { type: "info", text: search.message } : null,
  );

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        navigate({ to: search.redirect ?? "/", replace: true });
      }
    });
  }, [navigate, search.redirect]);

  function switchMode(next: Mode) {
    setMode(next);
    setMessage(null);
    setEmailError(null);
    setPasswordError(null);
  }

  function validate(): boolean {
    setEmailError(null);
    setPasswordError(null);
    let ok = true;
    const emailParsed = emailSchema.safeParse(email);
    if (!emailParsed.success) {
      setEmailError(emailParsed.error.issues[0].message);
      ok = false;
    }
    if (mode !== "forgot") {
      const schema = mode === "signin" ? signinPasswordSchema : passwordSchema;
      const pwParsed = schema.safeParse(password);
      if (!pwParsed.success) {
        setPasswordError(pwParsed.error.issues[0].message);
        ok = false;
      }
    }
    return ok;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    if (!validate()) return;

    setBusy(true);
    try {
      if (mode === "signin") {
        // Route through server endpoint so rate limiting (5 attempts / 15 min per IP+email) applies.
        const res = await fetch("/api/public/auth/login", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ email: email.trim(), password }),
        });
        const payload = (await res.json().catch(() => ({}))) as {
          error?: string;
          access_token?: string;
          refresh_token?: string;
          retry_after_sec?: number;
        };
        if (res.status === 429) {
          const retryHeader = res.headers.get("retry-after");
          const secs = Number(payload.retry_after_sec ?? retryHeader ?? 0);
          const mins = secs > 0 ? Math.ceil(secs / 60) : 15;
          throw new Error(
            (payload.error ?? "Too many attempts.") +
              ` Try again in about ${mins} minute${mins === 1 ? "" : "s"}.`,
          );
        }
        if (!res.ok) {
          throw new Error(payload.error ?? "Sign-in failed.");
        }
        if (!payload.access_token || !payload.refresh_token) {
          throw new Error("Sign-in failed.");
        }
        const { error } = await supabase.auth.setSession({
          access_token: payload.access_token,
          refresh_token: payload.refresh_token,
        });
        if (error) throw error;
        navigate({ to: search.redirect ?? "/admin", replace: true });
      } else if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        setMessage({
          type: "success",
          text: "Account created. Check your email to confirm before signing in.",
        });
        switchMode("signin");
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(
          email.trim(),
          {
            redirectTo: `${window.location.origin}/reset-password`,
          },
        );
        if (error) throw error;
        setMessage({
          type: "success",
          text: "If an account exists for that email, a reset link is on its way.",
        });
      }
    } catch (err) {
      setMessage({
        type: "error",
        text: friendlyAuthError((err as Error).message),
      });
    } finally {
      setBusy(false);
    }
  }

  const title =
    mode === "signin"
      ? "Welcome back."
      : mode === "signup"
        ? "Join the editorial team."
        : "Reset your password.";
  const subtitle =
    mode === "signin"
      ? "Sign in to access the content administration area."
      : mode === "signup"
        ? "Sign up to request content editor access from an administrator."
        : "Enter your email and we'll send you a link to reset your password.";
  const label =
    mode === "signin"
      ? "Sign in"
      : mode === "signup"
        ? "Create account"
        : "Send reset link";

  return (
    <section className="min-h-[80vh] py-16">
      <Container className="max-w-md">
        <div className="rounded-3xl border border-border/60 bg-canvas p-8 shadow-clay-sm sm:p-10">
          <p className="text-xs uppercase tracking-[0.22em] text-primary font-sans font-medium">
            {label}
          </p>
          <h1 className="mt-3 font-editorial text-3xl leading-tight text-balance">
            {title}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground text-pretty">
            {subtitle}
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-8 flex flex-col gap-4">
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-foreground/80">
                Email
              </span>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (emailError) setEmailError(null);
                  }}
                  aria-invalid={emailError ? true : undefined}
                  aria-describedby={emailError ? "email-error" : undefined}
                  className={`w-full rounded-full border bg-alabaster/50 py-2.5 pl-10 pr-4 text-sm outline-none focus:bg-canvas focus:ring-2 ${
                    emailError
                      ? "border-destructive/60 focus:border-destructive focus:ring-destructive/20"
                      : "border-border/70 focus:border-primary focus:ring-primary/20"
                  }`}
                  placeholder="you@example.com"
                />
              </div>
              {emailError ? (
                <p id="email-error" className="mt-1.5 pl-1 text-xs text-destructive">
                  {emailError}
                </p>
              ) : null}
            </label>

            {mode !== "forgot" ? (
              <label className="block">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="block text-xs font-medium text-foreground/80">
                    Password
                  </span>
                  {mode === "signin" ? (
                    <button
                      type="button"
                      onClick={() => switchMode("forgot")}
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      Forgot password?
                    </button>
                  ) : null}
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="password"
                    required
                    minLength={mode === "signup" ? 8 : undefined}
                    autoComplete={
                      mode === "signin" ? "current-password" : "new-password"
                    }
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (passwordError) setPasswordError(null);
                    }}
                    aria-invalid={passwordError ? true : undefined}
                    aria-describedby={
                      passwordError ? "password-error" : undefined
                    }
                    className={`w-full rounded-full border bg-alabaster/50 py-2.5 pl-10 pr-4 text-sm outline-none focus:bg-canvas focus:ring-2 ${
                      passwordError
                        ? "border-destructive/60 focus:border-destructive focus:ring-destructive/20"
                        : "border-border/70 focus:border-primary focus:ring-primary/20"
                    }`}
                    placeholder="••••••••"
                  />
                </div>
                {passwordError ? (
                  <p
                    id="password-error"
                    className="mt-1.5 pl-1 text-xs text-destructive"
                  >
                    {passwordError}
                  </p>
                ) : mode === "signup" ? (
                  <p className="mt-1.5 pl-1 text-xs text-muted-foreground">
                    At least 8 characters.
                  </p>
                ) : null}
              </label>
            ) : null}

            {message ? (
              <p
                id="auth-form-message"
                role={message.type === "error" ? "alert" : "status"}
                aria-live={message.type === "error" ? "assertive" : "polite"}
                className={`rounded-2xl px-4 py-2.5 text-sm ${
                  message.type === "error"
                    ? "bg-destructive/10 text-destructive"
                    : message.type === "info"
                      ? "bg-muted text-foreground/80"
                      : "bg-primary/10 text-primary"
                }`}
              >
                {message.text}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={busy}
              aria-busy={busy}
              aria-describedby={message ? "auth-form-message" : undefined}
              className="group mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground shadow-editorial transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Please wait…</span>
                </>
              ) : (
                <>
                  {label}
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden="true" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-muted-foreground">
            {mode === "signin" ? (
              <>
                No account yet?{" "}
                <button
                  type="button"
                  onClick={() => switchMode("signup")}
                  className="font-medium text-primary hover:underline"
                >
                  Create one
                </button>
              </>
            ) : mode === "signup" ? (
              <>
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => switchMode("signin")}
                  className="font-medium text-primary hover:underline"
                >
                  Sign in
                </button>
              </>
            ) : (
              <>
                Remembered it?{" "}
                <button
                  type="button"
                  onClick={() => switchMode("signin")}
                  className="font-medium text-primary hover:underline"
                >
                  Back to sign in
                </button>
              </>
            )}
          </div>

          <p className="mt-8 text-center text-xs text-muted-foreground">
            <Link to="/" className="hover:text-foreground">
              ← Back to the site
            </Link>
          </p>
        </div>
      </Container>
    </section>
  );
}
