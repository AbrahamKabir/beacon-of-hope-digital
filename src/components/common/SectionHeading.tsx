import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

interface Props {
  eyebrow?: ReactNode;
  title: ReactNode;
  lede?: ReactNode;
  align?: "left" | "center";
  className?: string;
  as?: "h1" | "h2";
}

export function SectionHeading({
  eyebrow,
  title,
  lede,
  align = "left",
  className,
  as: Tag = "h2",
}: Props) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        align === "center" && "items-center text-center",
        className,
      )}
    >
      {eyebrow ? (
        <span className="text-xs uppercase tracking-[0.22em] text-primary font-sans font-medium">
          {eyebrow}
        </span>
      ) : null}
      <Tag className="font-editorial text-3xl sm:text-4xl md:text-5xl leading-[1.08] text-balance">
        {title}
      </Tag>
      {lede ? (
        <p className="max-w-2xl text-base sm:text-lg text-muted-foreground text-pretty">
          {lede}
        </p>
      ) : null}
    </div>
  );
}
