import logoMain from "@/assets/logo-main.png.asset.json";
import logoFooter from "@/assets/logo-footer.png.asset.json";
import { useTranslation } from "@/i18n/LanguageProvider";

interface LogoProps {
  variant?: "mark" | "lockup";
  className?: string;
  size?: number;
}

export function Logo({ variant = "mark", className, size = 44 }: LogoProps) {
  const { dict } = useTranslation();
  const src = variant === "lockup" ? logoFooter.url : logoMain.url;
  return (
    <img
      src={src}
      alt={`${dict.brand.name} — ${dict.brand.tagline}`}
      width={variant === "lockup" ? size * 4 : size}
      height={size}
      className={className}
      loading="eager"
      decoding="async"
    />
  );
}
