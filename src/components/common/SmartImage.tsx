/**
 * SmartImage — consistent lazy-loading, decoding, and blur placeholder for
 * CMS-served images. No srcset since our media proxy serves single-size
 * originals; the blur placeholder is a CSS gradient shown until decode.
 */
import { useState, type ImgHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Props = ImgHTMLAttributes<HTMLImageElement> & {
  /** Prefer this image for LCP: eager load, high priority, sync decode. */
  priority?: boolean;
  /** Wrapper aspect-ratio utility, e.g. "aspect-[4/3]". */
  aspectClassName?: string;
  /** Optional wrapper class. */
  wrapperClassName?: string;
};

export function SmartImage({
  priority = false,
  aspectClassName,
  wrapperClassName,
  className,
  onLoad,
  loading,
  decoding,
  ...rest
}: Props) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div
      className={cn(
        "relative overflow-hidden bg-alabaster",
        aspectClassName,
        wrapperClassName,
      )}
    >
      {/* Shimmer/blur placeholder — hidden once loaded */}
      <div
        aria-hidden="true"
        className={cn(
          "absolute inset-0 bg-gradient-to-br from-alabaster via-canvas to-alabaster/60 transition-opacity duration-500",
          loaded ? "opacity-0" : "opacity-100 motion-safe:animate-pulse",
        )}
      />
      <img
        {...rest}
        loading={loading ?? (priority ? "eager" : "lazy")}
        decoding={decoding ?? (priority ? "sync" : "async")}
        // @ts-expect-error fetchpriority is valid HTML, not yet in React types
        fetchpriority={priority ? "high" : "auto"}
        onLoad={(e) => {
          setLoaded(true);
          onLoad?.(e);
        }}
        className={cn(
          "h-full w-full object-cover transition-opacity duration-500",
          loaded ? "opacity-100" : "opacity-0",
          className,
        )}
      />
    </div>
  );
}
