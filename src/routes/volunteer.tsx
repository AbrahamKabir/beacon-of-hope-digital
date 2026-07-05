import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { Loader2, Send, CheckCircle2, Heart } from "lucide-react";
import { Container } from "@/components/common/Container";

const INTERESTS = [
  { id: "old_age_home", label: "Old Age Home" },
  { id: "medical_center", label: "Medical Center" },
  { id: "school", label: "School" },
  { id: "fundraising", label: "Fundraising" },
  { id: "events", label: "Events & outreach" },
  { id: "other", label: "Other" },
] as const;

const AVAILABILITY = [
  "Weekends",
  "Weekdays",
  "Evenings",
  "Full-time",
  "Occasional / one-off",
] as const;

const schema = z.object({
  name: z.string().trim().min(1, "Please share your name.").max(120),
  email: z.string().trim().email("Enter a valid email address.").max(255),
  phone: z.string().trim().max(40).optional(),
  city: z.string().trim().max(120).optional(),
  availability: z.string().trim().max(120).optional(),
  interests: z.array(z.string()).min(1, "Pick at least one area you want to help with."),
  skills: z.string().trim().max(600).optional(),
  message: z.string().trim().max(2000).optional(),
});

type FormState = z.infer<typeof schema>;

const initial: FormState = {
  name: "",
  email: "",
  phone: "",
  city: "",
  availability: "",
  interests: [],
  skills: "",
  message: "",
};

export const Route = createFileRoute("/volunteer")({
  head: () => ({
    meta: [
      { title: "Volunteer — Abdul Ali Shebashram" },
      {
        name: "description",
        content:
          "Contribute your time to elder care, teaching, healthcare outreach, or fundraising with Abdul Ali Shebashram.",
      },
      { property: "og:title", content: "Volunteer — Abdul Ali Shebashram" },
      {
        property: "og:description",
        content:
          "Join us as a teacher, healthcare volunteer, community organizer, or fundraiser.",
      },
    ],
  }),
  component: VolunteerPage,
});

function VolunteerPage() {
  const [form, setForm] = useState<FormState>(initial);
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<
    { kind: "success" } | { kind: "error"; text: string } | null
  >(null);

  function update<K extends keyof FormState>(k: K, v: FormState[K]) {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  }

  function toggleInterest(id: string) {
    setForm((f) => ({
      ...f,
      interests: f.interests.includes(id)
        ? f.interests.filter((x) => x !== id)
        : [...f.interests, id],
    }));
    if (errors.interests) setErrors((e) => ({ ...e, interests: undefined }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus(null);
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      const es: Partial<Record<keyof FormState, string>> = {};
      parsed.error.issues.forEach((i) => {
        const k = i.path[0] as keyof FormState;
        if (!es[k]) es[k] = i.message;
      });
      setErrors(es);
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/public/volunteer", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...parsed.data, website }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
      setStatus({ kind: "success" });
      setForm(initial);
    } catch (err) {
      setStatus({ kind: "error", text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  }

  if (status?.kind === "success") {
    return (
      <section className="min-h-[70vh] py-20">
        <Container className="max-w-xl text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Heart className="h-7 w-7" aria-hidden="true" />
          </span>
          <h1 className="mt-6 font-editorial text-4xl leading-tight text-balance">
            Thank you for offering your time.
          </h1>
          <p className="mt-4 text-muted-foreground text-pretty">
            A coordinator will read your application and reach out within a week. If your
            request is urgent, please call or WhatsApp us directly.
          </p>
          <button
            type="button"
            onClick={() => setStatus(null)}
            className="mt-8 inline-flex items-center justify-center gap-2 rounded-full border border-border/60 bg-canvas px-5 py-2.5 text-sm font-medium text-foreground shadow-clay-sm transition hover:-translate-y-0.5"
          >
            Submit another application
          </button>
        </Container>
      </section>
    );
  }

  return (
    <section className="py-20">
      <Container>
        <div className="max-w-2xl">
          <p className="text-xs uppercase tracking-[0.22em] text-primary font-sans font-medium">
            Volunteer
          </p>
          <h1 className="mt-3 font-editorial text-4xl leading-tight text-balance sm:text-5xl">
            Bring your skills to the village.
          </h1>
          <p className="mt-4 text-lg text-muted-foreground text-pretty">
            Students, professionals, and community members are welcome. Tell us how
            you&apos;d like to help — we&apos;ll match you with the right team.
          </p>
        </div>

        <form
          onSubmit={submit}
          noValidate
          className="mt-12 grid gap-10 lg:grid-cols-5"
        >
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            className="hidden"
            aria-hidden="true"
          />

          <div className="lg:col-span-3 space-y-6 rounded-3xl border border-border/60 bg-canvas p-6 shadow-clay-sm sm:p-8">
            <fieldset className="grid gap-4 sm:grid-cols-2">
              <legend className="sr-only">About you</legend>
              <Field
                id="v-name"
                label="Full name"
                required
                value={form.name}
                onChange={(v) => update("name", v)}
                error={errors.name}
              />
              <Field
                id="v-email"
                label="Email"
                type="email"
                required
                value={form.email}
                onChange={(v) => update("email", v)}
                error={errors.email}
              />
              <Field
                id="v-phone"
                label="Phone / WhatsApp"
                type="tel"
                value={form.phone ?? ""}
                onChange={(v) => update("phone", v)}
                error={errors.phone}
              />
              <Field
                id="v-city"
                label="City"
                value={form.city ?? ""}
                onChange={(v) => update("city", v)}
                error={errors.city}
              />
            </fieldset>

            <div>
              <label
                htmlFor="v-availability"
                className="mb-1.5 block text-xs font-medium text-foreground/80"
              >
                Availability
              </label>
              <select
                id="v-availability"
                value={form.availability ?? ""}
                onChange={(e) => update("availability", e.target.value)}
                className="w-full rounded-full border border-border/70 bg-alabaster/50 px-4 py-2.5 text-sm outline-none focus:border-primary focus:bg-canvas focus:ring-2 focus:ring-primary/20"
              >
                <option value="">Select…</option>
                {AVAILABILITY.map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </select>
            </div>

            <fieldset>
              <legend className="mb-2 text-xs font-medium text-foreground/80">
                How would you like to help? <span aria-hidden="true">*</span>
              </legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {INTERESTS.map((opt) => {
                  const checked = form.interests.includes(opt.id);
                  return (
                    <label
                      key={opt.id}
                      className={`flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 text-sm transition ${
                        checked
                          ? "border-primary/60 bg-primary/5 text-foreground"
                          : "border-border/60 bg-alabaster/40 hover:bg-canvas"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleInterest(opt.id)}
                        className="h-4 w-4 accent-primary"
                      />
                      {opt.label}
                    </label>
                  );
                })}
              </div>
              {errors.interests ? (
                <p className="mt-2 text-xs text-destructive" role="alert">
                  {errors.interests}
                </p>
              ) : null}
            </fieldset>

            <div>
              <label
                htmlFor="v-skills"
                className="mb-1.5 block text-xs font-medium text-foreground/80"
              >
                Skills & experience
              </label>
              <textarea
                id="v-skills"
                rows={3}
                maxLength={600}
                value={form.skills ?? ""}
                onChange={(e) => update("skills", e.target.value)}
                className="w-full rounded-2xl border border-border/70 bg-alabaster/50 px-4 py-3 text-sm outline-none focus:border-primary focus:bg-canvas focus:ring-2 focus:ring-primary/20"
                placeholder="Teaching, nursing, design, fundraising, event logistics…"
              />
            </div>

            <div>
              <label
                htmlFor="v-message"
                className="mb-1.5 block text-xs font-medium text-foreground/80"
              >
                Anything else you&apos;d like to share?
              </label>
              <textarea
                id="v-message"
                rows={4}
                maxLength={2000}
                value={form.message ?? ""}
                onChange={(e) => update("message", e.target.value)}
                className="w-full rounded-2xl border border-border/70 bg-alabaster/50 px-4 py-3 text-sm outline-none focus:border-primary focus:bg-canvas focus:ring-2 focus:ring-primary/20"
              />
            </div>

            {status?.kind === "error" ? (
              <p
                role="alert"
                className="rounded-2xl bg-destructive/10 px-4 py-2.5 text-sm text-destructive"
              >
                {status.text}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground shadow-editorial transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Submitting…
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Submit application
                </>
              )}
            </button>
          </div>

          <aside className="lg:col-span-2">
            <div className="rounded-3xl border border-border/60 bg-alabaster/60 p-6 shadow-clay-sm sm:p-8">
              <h2 className="font-editorial text-2xl">What to expect</h2>
              <ol className="mt-5 space-y-4 text-sm text-muted-foreground">
                <Step n={1} title="Application review">
                  A coordinator reads every submission personally.
                </Step>
                <Step n={2} title="A short conversation">
                  We chat by phone or WhatsApp to understand how you&apos;d like to help.
                </Step>
                <Step n={3} title="Orientation">
                  Half-day orientation on-campus or remotely, depending on your role.
                </Step>
                <Step n={4} title="Start contributing">
                  Weekly rhythm agreed with your team lead — no pressure, real impact.
                </Step>
              </ol>
              <p className="mt-6 flex items-start gap-2 text-xs text-muted-foreground">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <span>
                  Under-18 volunteers are welcome for fundraising & events with a
                  parent&apos;s consent.
                </span>
              </p>
            </div>
          </aside>
        </form>
      </Container>
    </section>
  );
}

function Field(props: {
  label: string;
  id: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  type?: string;
  required?: boolean;
}) {
  const { label, id, value, onChange, error, type = "text", required } = props;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-medium text-foreground/80">
        {label}
        {required ? <span aria-hidden="true"> *</span> : null}
      </label>
      <input
        id={id}
        type={type}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`w-full rounded-full border bg-alabaster/50 px-4 py-2.5 text-sm outline-none focus:bg-canvas focus:ring-2 ${
          error
            ? "border-destructive/60 focus:border-destructive focus:ring-destructive/20"
            : "border-border/70 focus:border-primary focus:ring-primary/20"
        }`}
      />
      {error ? (
        <p id={`${id}-error`} className="mt-1 pl-1 text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
        {n}
      </span>
      <div>
        <p className="font-medium text-foreground">{title}</p>
        <p className="mt-0.5">{children}</p>
      </div>
    </li>
  );
}
