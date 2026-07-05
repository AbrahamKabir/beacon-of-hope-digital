import { cn } from "@/lib/utils";
import { Link, type LinkProps } from "@tanstack/react-router";
import type { ReactNode } from "react";

type Variant = "primary" | "donate" | "ghost" | "clay";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-sans font-medium tracking-tight transition-all duration-200 min-h-11 px-6 text-sm sm:text-[0.95rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-50 disabled:pointer-events-none";

const variants: Record<Variant, string> = {
  primary:
    "bg-primary text-primary-foreground hover:bg-primary/90 shadow-editorial",
  donate:
    "bg-donate text-donate-foreground hover:brightness-[0.97] shadow-editorial",
  ghost:
    "bg-transparent text-foreground hover:bg-alabaster border border-border/70",
  clay: "bg-alabaster text-foreground shadow-clay-sm hover:shadow-clay",
};

interface CommonProps {
  variant?: Variant;
  className?: string;
  children: ReactNode;
}

export function CtaLink({
  variant = "primary",
  className,
  children,
  ...linkProps
}: CommonProps & LinkProps) {
  return (
    <Link
      {...linkProps}
      className={cn(base, variants[variant], className)}
    >
      {children}
    </Link>
  );
}

export function CtaButton({
  variant = "primary",
  className,
  children,
  ...rest
}: CommonProps & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button {...rest} className={cn(base, variants[variant], className)}>
      {children}
    </button>
  );
}
