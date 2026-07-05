import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Building2,
  Copy,
  CheckCircle2,
  Heart,
  Smartphone,
  Check,
} from "lucide-react";
import { Container } from "@/components/common/Container";

const AMOUNTS = [500, 1000, 2500, 5000, 10000] as const;

type Method = "bkash" | "bank";

const BKASH = {
  number: "01712-345678",
  type: "Personal",
  merchant: "Abdul Ali Shebashram",
};

const BANK = {
  bankName: "Sonali Bank Limited",
  branch: "Harirampur, Manikganj",
  accountName: "Abdul Ali Shebashram",
  accountNumber: "0102-1234-56789",
  routingNumber: "200560789",
  swift: "BSONBDDH",
};

export const Route = createFileRoute("/donate")({
  head: () => ({
    meta: [
      { title: "Donate — Abdul Ali Shebashram" },
      {
        name: "description",
        content:
          "Support elders, patients, and learners at Abdul Ali Shebashram through bKash or bank transfer.",
      },
      { property: "og:title", content: "Donate — Abdul Ali Shebashram" },
      {
        property: "og:description",
        content:
          "One donation supports elder care, free medical services, and free education in a single community.",
      },
    ],
  }),
  component: DonatePage,
});

function DonatePage() {
  const [method, setMethod] = useState<Method>("bkash");
  const [amount, setAmount] = useState<number>(1000);
  const [custom, setCustom] = useState<string>("");
  const [step, setStep] = useState<"choose" | "instructions" | "confirmed">("choose");
  const [copied, setCopied] = useState<string | null>(null);

  const finalAmount = useMemo(() => {
    const c = Number(custom.replace(/[^0-9]/g, ""));
    return c > 0 ? c : amount;
  }, [amount, custom]);

  async function copy(value: string, id: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(id);
      setTimeout(() => setCopied((c) => (c === id ? null : c)), 1500);
    } catch {
      /* clipboard blocked — ignore */
    }
  }

  if (step === "confirmed") {
    return (
      <section className="min-h-[70vh] py-20">
        <Container className="max-w-xl text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Heart className="h-7 w-7" aria-hidden="true" />
          </span>
          <h1 className="mt-6 font-editorial text-4xl leading-tight text-balance">
            Thank you — your gift becomes their day.
          </h1>
          <p className="mt-4 text-muted-foreground text-pretty">
            We&apos;ll match your transfer of{" "}
            <span className="font-medium text-foreground">
              BDT {finalAmount.toLocaleString("en-BD")}
            </span>{" "}
            against incoming records and email you a receipt within two working days.
            If you have any questions, reach us on WhatsApp at{" "}
            <a href="https://wa.me/8801712345678" className="text-primary hover:underline">
              +880 1712-345678
            </a>
            .
          </p>
          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={() => {
                setStep("choose");
                setCustom("");
              }}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-border/60 bg-canvas px-5 py-2.5 text-sm font-medium shadow-clay-sm transition hover:-translate-y-0.5"
            >
              Give again
            </button>
            <a
              href="/our-work"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-editorial transition hover:bg-primary/90"
            >
              See where it goes →
            </a>
          </div>
        </Container>
      </section>
    );
  }

  return (
    <section className="py-20">
      <Container>
        <div className="max-w-2xl">
          <p className="text-xs uppercase tracking-[0.22em] text-primary font-sans font-medium">
            Donate
          </p>
          <h1 className="mt-3 font-editorial text-4xl leading-tight text-balance sm:text-5xl">
            Your gift becomes their day.
          </h1>
          <p className="mt-4 text-lg text-muted-foreground text-pretty">
            One donation supports elder care, free medical services, and free education
            in a single community. Give any amount — every gift is counted, reported,
            and remembered.
          </p>
        </div>

        <div className="mt-14 grid gap-10 lg:grid-cols-5">
          <div className="lg:col-span-3 rounded-3xl border border-border/60 bg-canvas p-6 shadow-clay-sm sm:p-8">
            {/* Steps */}
            <ol className="mb-6 flex items-center gap-2 text-xs text-muted-foreground">
              <StepBadge n={1} active={step === "choose"} done={step !== "choose"}>
                Choose
              </StepBadge>
              <span className="h-px flex-1 bg-border" />
              <StepBadge n={2} active={step === "instructions"} done={false}>
                Transfer
              </StepBadge>
            </ol>

            {step === "choose" ? (
              <>
                {/* Amount */}
                <p className="text-xs font-medium text-foreground/80">
                  Choose an amount (BDT)
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {AMOUNTS.map((a) => {
                    const selected = !custom && amount === a;
                    return (
                      <button
                        type="button"
                        key={a}
                        onClick={() => {
                          setAmount(a);
                          setCustom("");
                        }}
                        className={`rounded-full border px-4 py-2 text-sm transition ${
                          selected
                            ? "border-primary bg-primary text-primary-foreground shadow-editorial"
                            : "border-border/60 bg-alabaster/40 hover:bg-canvas"
                        }`}
                      >
                        ৳ {a.toLocaleString("en-BD")}
                      </button>
                    );
                  })}
                </div>
                <label className="mt-4 block">
                  <span className="mb-1.5 block text-xs font-medium text-foreground/80">
                    Or enter another amount
                  </span>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                      ৳
                    </span>
                    <input
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={custom}
                      onChange={(e) => setCustom(e.target.value.replace(/[^0-9]/g, ""))}
                      placeholder="Custom amount"
                      className="w-full rounded-full border border-border/70 bg-alabaster/50 py-2.5 pl-9 pr-4 text-sm outline-none focus:border-primary focus:bg-canvas focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                </label>

                {/* Method */}
                <p className="mt-8 text-xs font-medium text-foreground/80">
                  Choose a method
                </p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <MethodCard
                    active={method === "bkash"}
                    onClick={() => setMethod("bkash")}
                    icon={Smartphone}
                    title="bKash"
                    sub="Mobile money (Bangladesh)"
                  />
                  <MethodCard
                    active={method === "bank"}
                    onClick={() => setMethod("bank")}
                    icon={Building2}
                    title="Bank transfer"
                    sub="Domestic & international"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setStep("instructions")}
                  disabled={finalAmount <= 0}
                  className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground shadow-editorial transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  Continue with ৳ {finalAmount.toLocaleString("en-BD")} →
                </button>
              </>
            ) : (
              <>
                <p className="text-xs uppercase tracking-wider text-muted-foreground">
                  Step 2 of 2
                </p>
                <h2 className="mt-1 font-editorial text-2xl">
                  Send ৳ {finalAmount.toLocaleString("en-BD")} via{" "}
                  {method === "bkash" ? "bKash" : "bank transfer"}
                </h2>

                {method === "bkash" ? (
                  <ul className="mt-6 space-y-3">
                    <CopyRow
                      label="bKash number"
                      value={BKASH.number}
                      copied={copied === "bkash-number"}
                      onCopy={() => copy(BKASH.number, "bkash-number")}
                    />
                    <InfoRow label="Account type" value={BKASH.type} />
                    <InfoRow label="Recipient" value={BKASH.merchant} />
                    <InfoRow label="Reference" value={`Donation — ${finalAmount} BDT`} />
                  </ul>
                ) : (
                  <ul className="mt-6 space-y-3">
                    <InfoRow label="Bank" value={BANK.bankName} />
                    <InfoRow label="Branch" value={BANK.branch} />
                    <InfoRow label="Account name" value={BANK.accountName} />
                    <CopyRow
                      label="Account number"
                      value={BANK.accountNumber}
                      copied={copied === "bank-acc"}
                      onCopy={() => copy(BANK.accountNumber, "bank-acc")}
                    />
                    <CopyRow
                      label="Routing number"
                      value={BANK.routingNumber}
                      copied={copied === "bank-routing"}
                      onCopy={() => copy(BANK.routingNumber, "bank-routing")}
                    />
                    <CopyRow
                      label="SWIFT (international)"
                      value={BANK.swift}
                      copied={copied === "bank-swift"}
                      onCopy={() => copy(BANK.swift, "bank-swift")}
                    />
                  </ul>
                )}

                <p className="mt-6 rounded-2xl bg-alabaster/60 p-4 text-xs text-muted-foreground">
                  After sending, please tap <em>I&apos;ve sent it</em> below. We reconcile
                  every donation manually and email a receipt within two working days.
                </p>

                <div className="mt-8 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setStep("choose")}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-border/60 bg-canvas px-5 py-2.5 text-sm font-medium shadow-clay-sm transition hover:-translate-y-0.5"
                  >
                    ← Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep("confirmed")}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground shadow-editorial transition hover:bg-primary/90"
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    I&apos;ve sent it
                  </button>
                </div>
              </>
            )}
          </div>

          <aside className="lg:col-span-2 space-y-4">
            <div className="rounded-3xl border border-border/60 bg-alabaster/60 p-6 shadow-clay-sm sm:p-8">
              <h2 className="font-editorial text-2xl">Where it goes</h2>
              <ul className="mt-5 space-y-3 text-sm text-muted-foreground">
                <ImpactLine amount="৳ 500">One elder&apos;s meals for a week.</ImpactLine>
                <ImpactLine amount="৳ 1,000">A month of school supplies for a child.</ImpactLine>
                <ImpactLine amount="৳ 2,500">A free medical visit for a family.</ImpactLine>
                <ImpactLine amount="৳ 10,000+">Sustains a program for a full month.</ImpactLine>
              </ul>
            </div>
            <p className="rounded-3xl border border-border/60 bg-canvas p-6 text-xs text-muted-foreground shadow-clay-sm sm:p-8">
              Abdul Ali Shebashram is registered under the Ministry of Social Welfare,
              Government of Bangladesh. Annual audited reports are published on the{" "}
              <a href="/transparency" className="text-primary hover:underline">
                Transparency
              </a>{" "}
              page.
            </p>
          </aside>
        </div>
      </Container>
    </section>
  );
}

function MethodCard({
  active,
  onClick,
  icon: Icon,
  title,
  sub,
}: {
  active: boolean;
  onClick: () => void;
  icon: typeof Building2;
  title: string;
  sub: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex items-center gap-3 rounded-2xl border px-4 py-4 text-left transition ${
        active
          ? "border-primary/60 bg-primary/5 shadow-clay-sm"
          : "border-border/60 bg-alabaster/40 hover:bg-canvas"
      }`}
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-sm font-medium">{title}</span>
        <span className="text-xs text-muted-foreground">{sub}</span>
      </span>
    </button>
  );
}

function StepBadge({
  n,
  active,
  done,
  children,
}: {
  n: number;
  active: boolean;
  done: boolean;
  children: React.ReactNode;
}) {
  return (
    <li className="flex items-center gap-2">
      <span
        className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-semibold ${
          done
            ? "bg-primary text-primary-foreground"
            : active
              ? "bg-primary/10 text-primary"
              : "bg-alabaster text-muted-foreground"
        }`}
      >
        {done ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : n}
      </span>
      <span className={active || done ? "text-foreground" : ""}>{children}</span>
    </li>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <li className="flex items-center justify-between rounded-2xl border border-border/60 bg-alabaster/40 px-4 py-3 text-sm">
      <span className="text-xs uppercase tracking-wider text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </li>
  );
}

function CopyRow({
  label,
  value,
  copied,
  onCopy,
}: {
  label: string;
  value: string;
  copied: boolean;
  onCopy: () => void;
}) {
  return (
    <li className="flex items-center justify-between gap-3 rounded-2xl border border-border/60 bg-alabaster/40 px-4 py-3 text-sm">
      <div className="min-w-0">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
        <p className="truncate font-medium">{value}</p>
      </div>
      <button
        type="button"
        onClick={onCopy}
        className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border/60 bg-canvas px-3 py-1.5 text-xs font-medium transition hover:-translate-y-0.5"
        aria-label={`Copy ${label}`}
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            Copied
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            Copy
          </>
        )}
      </button>
    </li>
  );
}

function ImpactLine({ amount, children }: { amount: string; children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-3">
      <span className="mt-0.5 shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
        {amount}
      </span>
      <span>{children}</span>
    </li>
  );
}
