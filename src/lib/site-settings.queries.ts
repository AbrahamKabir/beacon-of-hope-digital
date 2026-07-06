/**
 * CMS-driven site settings (contact info, socials, nav, footer).
 * Cached indefinitely for public reads; admin editors invalidate on save.
 */
import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type PhoneEntry = { label?: string; value: string };
export type EmailEntry = { label?: string; value: string };
export type SocialLinks = {
  facebook?: string;
  instagram?: string;
  youtube?: string;
  linkedin?: string;
  twitter?: string;
};
export type NavItem = { label_en: string; label_bn?: string; href: string };
export type FooterBlob = {
  tagline_en?: string;
  tagline_bn?: string;
  columns?: Array<{ heading_en: string; heading_bn?: string; links: NavItem[] }>;
};

export type SiteSettings = {
  phones: PhoneEntry[];
  emails: EmailEntry[];
  address: string | null;
  address_bn: string | null;
  map_lat: number | null;
  map_lng: number | null;
  socials: SocialLinks;
  nav: NavItem[];
  footer: FooterBlob;
};

export const DEFAULT_SETTINGS: SiteSettings = {
  phones: [],
  emails: [],
  address: null,
  address_bn: null,
  map_lat: null,
  map_lng: null,
  socials: {},
  nav: [],
  footer: {},
};

export const siteSettingsQueryOptions = queryOptions({
  queryKey: ["site-settings"],
  queryFn: async (): Promise<SiteSettings> => {
    const { data, error } = await supabase
      .from("site_settings")
      .select("phones,emails,address,address_bn,map_lat,map_lng,socials,nav,footer")
      .eq("id", 1)
      .maybeSingle();
    if (error) throw error;
    if (!data) return DEFAULT_SETTINGS;
    return {
      phones: (data.phones as PhoneEntry[]) ?? [],
      emails: (data.emails as EmailEntry[]) ?? [],
      address: data.address,
      address_bn: data.address_bn,
      map_lat: data.map_lat as number | null,
      map_lng: data.map_lng as number | null,
      socials: (data.socials as SocialLinks) ?? {},
      nav: (data.nav as NavItem[]) ?? [],
      footer: (data.footer as FooterBlob) ?? {},
    };
  },
  staleTime: 5 * 60_000,
  gcTime: 30 * 60_000,
});
