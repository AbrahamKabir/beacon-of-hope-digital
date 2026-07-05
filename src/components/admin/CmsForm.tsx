import { useId, type ReactNode } from "react";

/** Minimal shared field primitives so every CMS editor looks consistent and stays a11y-correct. */

export function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  const fallbackId = useId();
  const id = htmlFor ?? fallbackId;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  return (
    <div>
      <label htmlFor={id} className="mb-1 flex items-center justify-between text-xs uppercase tracking-wider text-muted-foreground">
        <span>{label}</span>
      </label>
      <div>{children}</div>
      {error ? (
        <p
          id={errorId}
          role="alert"
          className="mt-1 flex items-center gap-1 text-[11px] text-destructive"
        >
          <span aria-hidden="true">•</span>
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="mt-1 text-[11px] text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function TextInput(
  props: React.InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean },
) {
  const { className = "", invalid, ...rest } = props;
  return (
    <input
      {...rest}
      aria-invalid={invalid || undefined}
      className={`w-full rounded-xl border ${
        invalid ? "border-destructive" : "border-border"
      } bg-background px-3 py-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${className}`}
    />
  );
}

export function TextArea(
  props: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean },
) {
  const { className = "", invalid, ...rest } = props;
  return (
    <textarea
      {...rest}
      aria-invalid={invalid || undefined}
      className={`w-full rounded-xl border ${
        invalid ? "border-destructive" : "border-border"
      } bg-background px-3 py-2 text-sm leading-relaxed focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${className}`}
    />
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  id,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  id?: string;
}) {
  const fallback = useId();
  const inputId = id ?? fallback;
  return (
    <label htmlFor={inputId} className="inline-flex cursor-pointer items-center gap-2 text-sm">
      <input
        id={inputId}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
      />
      <span>{label}</span>
    </label>
  );
}

export function PrimaryButton(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { className = "", ...rest } = props;
  return (
    <button
      type="button"
      {...rest}
      className={`inline-flex min-h-9 items-center gap-2 rounded-full bg-primary px-4 py-1.5 text-xs uppercase tracking-wider text-primary-foreground hover:bg-primary/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-50 ${className}`}
    />
  );
}

export function GhostButton(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { className = "", ...rest } = props;
  return (
    <button
      type="button"
      {...rest}
      className={`inline-flex min-h-9 items-center gap-2 rounded-full border border-border px-4 py-1.5 text-xs uppercase tracking-wider text-muted-foreground hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-40 ${className}`}
    />
  );
}

export function DestructiveButton(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { className = "", ...rest } = props;
  return (
    <button
      type="button"
      {...rest}
      className={`inline-flex min-h-9 items-center gap-2 rounded-full border border-destructive/50 px-4 py-1.5 text-xs uppercase tracking-wider text-destructive hover:bg-destructive/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-destructive disabled:opacity-40 ${className}`}
    />
  );
}

/** Live-region toast — one per page. */
export function StatusLine({ tone, children }: { tone: "info" | "success" | "error"; children: ReactNode }) {
  const color =
    tone === "success"
      ? "text-emerald-600"
      : tone === "error"
      ? "text-destructive"
      : "text-muted-foreground";
  return (
    <p role="status" aria-live="polite" className={`text-xs ${color}`}>
      {children}
    </p>
  );
}
