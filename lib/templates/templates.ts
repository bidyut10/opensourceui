export type TemplateCardLayout =
  "split-right" | "wide-canvas" | "framed-editorial" | "split-left";

export interface TemplateShowcaseItem {
  id: string;
  title: string;
  description: string;
  /** Quiet inline price (e.g. "$49", "$29", "Free") — omit for coming-soon items */
  price?: string;
  /** Short stack or page count note (e.g. "Next.js · 6 pages") */
  meta?: string;
  /** Omit for coming-soon items so the card isn't a dead link */
  href?: string;
  /** Live demo URL opened in a new tab */
  liveUrl?: string;
  /** Local image path in /public (e.g. "/templates/saas-landing.webp") */
  imageSrc?: string;
  imageAlt?: string;
  /** Optional preview URL displayed inside the macOS browser bar for upcoming templates */
  previewUrl?: string;
  /** Marks a template as upcoming and renders the clean macOS browser canvas */
  status?: "available" | "coming-soon";
  /** Controls card composition so templates don't look repetitive */
  layout: TemplateCardLayout;
  /** Distinct pattern-free light studio backdrop */
  surfaceClassName: string;
}

export const DEFAULT_TEMPLATE_ITEMS: readonly TemplateShowcaseItem[] = [
  {
    id: "saas-landing",
    title: "SaaS Landing",
    description:
      "Editorial product landing page with pricing, interactive feature sections, and smooth scroll motion.",
    price: "$49",
    meta: "Next.js · Tailwind · Motion",
    href: "/templates/saas-landing",
    liveUrl: "https://codewiseai.vercel.app/",
    imageSrc: "/images/templates/codewise-banner.webp",
    imageAlt: "SaaS Landing Next.js template preview",
    status: "available",
    layout: "split-right",
    surfaceClassName:
      "bg-linear-to-br from-[#ECF4FF] via-[#F4F8FF] to-[#FAFBFD]",
  },
  {
    id: "portfolio",
    title: "Design Engineer Portfolio",
    description:
      "Minimal case-study and project showcase built for engineers and indie makers.",
    meta: "Next.js · MDX",
    previewUrl: "portfolio.opensourceui.in",
    status: "coming-soon",
    layout: "wide-canvas",
    surfaceClassName:
      "bg-linear-to-br from-[#FBF3E7] via-[#F7ECDD] to-[#EFE2CE]",
  },
  {
    id: "agency-studio",
    title: "Studio & Agency",
    description:
      "Quiet typography-led agency site with work archive and inquiry flow.",
    meta: "Next.js · 6 pages",
    previewUrl: "agency.opensourceui.in",
    status: "coming-soon",
    layout: "framed-editorial",
    surfaceClassName:
      "bg-linear-to-b from-[#EAF5F0] via-[#F1F8F5] to-[#E6F2EC]",
  },
  {
    id: "product-docs",
    title: "Product & Docs",
    description:
      "Clean documentation, changelog, and launch pages designed for developer tools.",
    price: "$39",
    meta: "Next.js · Search ready",
    href: "/templates/product-docs",
    liveUrl: "https://auth-scale.vercel.app/",
    imageSrc: "/images/templates/authscale-banner.webp",
    imageAlt: "Product and Docs template preview",
    status: "available",
    layout: "split-left",
    surfaceClassName:
      "bg-linear-to-br from-[#EEF1F5] via-[#E9EEF4] to-[#E2E8F0]",
  },
] as const;
