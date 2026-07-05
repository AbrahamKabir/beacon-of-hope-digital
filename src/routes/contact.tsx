import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { Loader2, Mail, Phone, MessageCircle, MapPin, Send, CheckCircle2 } from "lucide-react";
import { Container } from "@/components/common/Container";

const schema = z.object({
  name: z.string().trim().min(1, "Please share your name.").max(120),
  email: z.string().trim().email("Enter a valid email address.").max(255),
  phone: z.string().trim().max(40).optional(),
  subject: z.string().trim().max(160).optional(),
  message: z
    .string()
    .trim()
    .min(10, "Please write at least a short message (10+ characters).")
    .max(2000, "Message must be under 2000 characters."),
});

type FormState = z.infer<typeof schema>;

const initial: FormState = { name: "", email: "", phone: "", subject: "", message: "" };

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — Abdul Ali Shebashram" },
      {
        name: "description",
        content:
          "Reach Abdul Ali Shebashram by phone, WhatsApp, email, or in person at our campus in Harirampur, Manikganj.",
      },
      { property: "og:title", content: "Contact — Abdul Ali Shebashram" },
      {
        property: "og:description",
        content: "Phone, WhatsApp, email, address, and directions to our Manikganj campus.",
      },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const [form, setForm] = useState<FormState>(initial);
  const [website, setWebsite] = useState(""); // honeypot
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<
    { kind: "success"; text: string } | { kind: "error"; text: string } | null
  >(null);

  function update<K extends keyof FormState>(k: K, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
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
      const res = await fetch("/api/public/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...parsed.data, website }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
      setStatus({
        kind: "success",
        text: "Thank you — your message reached us. We usually reply within two working days.",
      });
      setForm(initial);
    } catch (err) {
      setStatus({ kind: "error", text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="py-20">
      <Container>
        <div className="max-w-2xl">
          <p className="text-xs uppercase tracking-[0.22em] text-primary font-sans font-medium">
            Contact
          </p>
          <h1 className="mt-3 font-editorial text-4xl leading-tight text-balance sm:text-5xl">
            Come visit. Or write.
          </h1>
          <p className="mt-4 text-lg text-muted-foreground text-pretty">
            Our campus welcomes visitors year-round. Send a message and we&apos;ll get back to
            you — or come tea with the residents any afternoon.
          </p>
        </div>

        <div className="mt-14 grid gap-10 lg:grid-cols-5">
          {/* Form */}
          <div className="lg:col-span-3">
            {status?.kind === "success" ? (
              <div
                role="status"
                aria-live="polite"
                className="rounded-3xl border border-primary/20 bg-primary/5 p-8 shadow-clay-sm"
              >
                <CheckCircle2 className="h-8 w-8 text-primary" aria-hidden="true" />
                <h2 className="mt-3 font-editorial text-2xl">Message received.</h2>
                <p className="mt-2 text-muted-foreground">{status.text}</p>
                <button
                  type="button"
                  onClick={() => setStatus(null)}
                  className="mt-6 text-sm font-medium text-primary hover:underline"
                >
                  Send another message →
                </button>
              </div>
            ) : (
              <form
                onSubmit={submit}
                noValidate
                className="rounded-3xl border border-border/60 bg-canvas p-6 shadow-clay-sm sm:p-8"
              >
                {/* Honeypot */}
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

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    label="Your name"
                    id="c-name"
                    required
                    value={form.name}
                    onChange={(v) => update("name", v)}
                    error={errors.name}
                  />
                  <Field
                    label="Email"
                    id="c-email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(v) => update("email", v)}
                    error={errors.email}
                  />
                  <Field
                    label="Phone (optional)"
                    id="c-phone"
                    type="tel"
                    value={form.phone ?? ""}
                    onChange={(v) => update("phone", v)}
                    error={errors.phone}
                  />
                  <Field
                    label="Subject (optional)"
                    id="c-subject"
                    value={form.subject ?? ""}
                    onChange={(v) => update("subject", v)}
                    error={errors.subject}
                  />
                </div>

                <div className="mt-4">
                  <label
                    htmlFor="c-message"
                    className="mb-1.5 block text-xs font-medium text-foreground/80"
                  >
                    Message <span aria-hidden="true">*</span>
                  </label>
                  <textarea
                    id="c-message"
                    required
                    rows={6}
                    maxLength={2000}
                    value={form.message}
                    onChange={(e) => update("message", e.target.value)}
                    aria-invalid={errors.message ? true : undefined}
                    aria-describedby={errors.message ? "c-message-error" : undefined}
                    className={`w-full rounded-2xl border bg-alabaster/50 px-4 py-3 text-sm outline-none focus:bg-canvas focus:ring-2 ${
                      errors.message
                        ? "border-destructive/60 focus:border-destructive focus:ring-destructive/20"
                        : "border-border/70 focus:border-primary focus:ring-primary/20"
                    }`}
                    placeholder="Tell us what's on your mind…"
                  />
                  <div className="mt-1 flex items-center justify-between text-xs">
                    {errors.message ? (
                      <span id="c-message-error" className="text-destructive">
                        {errors.message}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">
                        Minimum 10 characters.
                      </span>
                    )}
                    <span className="text-muted-foreground">
                      {form.message.length}/2000
                    </span>
                  </div>
                </div>

                {status?.kind === "error" ? (
                  <p
                    role="alert"
                    className="mt-4 rounded-2xl bg-destructive/10 px-4 py-2.5 text-sm text-destructive"
                  >
                    {status.text}
                  </p>
                ) : null}

                <button
                  type="submit"
                  disabled={busy}
                  className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground shadow-editorial transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {busy ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Sending…
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" aria-hidden="true" />
                      Send message
                    </>
                  )}
                </button>
              </form>
            )}
          </div>

          {/* Contact card */}
          <aside className="lg:col-span-2">
            <div className="rounded-3xl border border-border/60 bg-alabaster/60 p-6 shadow-clay-sm sm:p-8">
              <h2 className="font-editorial text-2xl">Other ways to reach us</h2>
              <ul className="mt-6 space-y-5 text-sm">
                <ContactItem
                  icon={MapPin}
                  label="Campus"
                  value="Harirampur, Manikganj, Bangladesh"
                />
                <ContactItem
                  icon={Phone}
                  label="Phone"
                  value="+880 1712-345678"
                  href="tel:+8801712345678"
                />
                <ContactItem
                  icon={MessageCircle}
                  label="WhatsApp"
                  value="+880 1712-345678"
                  href="https://wa.me/8801712345678"
                />
                <ContactItem
                  icon={Mail}
                  label="Email"
                  value="hello@abdulalishebashram.com"
                  href="mailto:hello@abdulalishebashram.com"
                />
              </ul>
              <p className="mt-6 text-xs text-muted-foreground">
                Office hours: Sunday–Thursday, 9:00 – 17:00 (BST)
              </p>
            </div>
          </aside>
        </div>

        {/* Map */}
        <div className="mt-16">
          <h2 className="font-editorial text-2xl">Find us</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Harirampur is about 3 hours by road from Dhaka.
          </p>
          <div className="mt-6 overflow-hidden rounded-3xl border border-border/60 shadow-clay-sm">
            <iframe
              title="Map to Abdul Ali Shebashram campus in Harirampur, Manikganj"
              src="https://www.openstreetmap.org/export/embed.html?bbox=89.85%2C23.66%2C90.05%2C23.82&layer=mapnik&marker=23.7413%2C89.9450"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-[420px] w-full border-0"
            />
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            <a
              href="https://www.openstreetmap.org/?mlat=23.7413&mlon=89.9450#map=12/23.7413/89.9450"
              target="_blank"
              rel="noreferrer noopener"
              className="hover:text-foreground"
            >
              Open larger map ↗
            </a>
          </p>
        </div>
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

function ContactItem({
  icon: Icon,
  label,
  value,
  href,
}: {
  icon: typeof MapPin;
  label: string;
  value: string;
  href?: string;
}) {
  const body = (
    <>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-xs uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
        <span className="text-sm font-medium text-foreground">{value}</span>
      </span>
    </>
  );
  return (
    <li>
      {href ? (
        <a
          href={href}
          className="flex items-center gap-3 rounded-2xl -m-2 p-2 transition hover:bg-canvas/60"
        >
          {body}
        </a>
      ) : (
        <div className="flex items-center gap-3">{body}</div>
      )}
    </li>
  );
}
