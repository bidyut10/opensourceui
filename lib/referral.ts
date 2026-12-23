import { siteConfig } from "@/lib/site";

export type ReferralOptions = Readonly<{
  medium?: string;
  campaign: string;
}>;

/**
 * Appends consistent `ref` and `utm_*` attribution params to external outbound
 * sponsor and live-demo URLs without mutating internal links.
 */
export function withReferralParams(
  url: string,
  { medium = "sponsor", campaign }: ReferralOptions,
): string {
  try {
    const parsed = new URL(url);
    parsed.searchParams.set("ref", siteConfig.name);
    parsed.searchParams.set("utm_source", siteConfig.name);
    parsed.searchParams.set("utm_medium", medium);
    parsed.searchParams.set("utm_campaign", campaign);
    return parsed.toString();
  } catch {
    return url;
  }
}
