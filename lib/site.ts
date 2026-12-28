const rawLastUpdated =
  process.env.NEXT_PUBLIC_LAST_UPDATED_AT || "2026-12-28T00:00:00.000Z";
const parsedLastUpdated = new Date(rawLastUpdated);
const lastUpdatedIso = Number.isNaN(parsedLastUpdated.getTime())
  ? "2026-12-28T00:00:00.000Z"
  : parsedLastUpdated.toISOString();
const lastUpdatedLabel = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
}).format(new Date(lastUpdatedIso));

export const siteConfig = {
  name: "opensourceui",
  displayName: "Opensource UI",
  title:
    "Opensource UI — Free React UI Library & Next.js Components (Copy-Paste)",
  description:
    "Opensource UI is a source-available UI library for React and Next.js — 100+ copy-paste components, Tailwind CSS blocks, iPhone and MacBook mockups, and TypeScript source. Free for personal and non-commercial projects with attribution at opensourceui.in.",
  url: "https://opensourceui.in",
  ogImage: "/images/elements/opensourceui-banner.webp",
  ogImageVersion: "20261224",
  launchedAt: "2026-07-09",
  updatedAt: lastUpdatedIso.slice(0, 10),
  lastUpdatedLabel,
  github: {
    url: "https://github.com/bidyut10/opensourceui",
    sponsorsUrl: "https://github.com/sponsors/bidyut10",
  },
  /**
   * Polar Checkout Links (public URLs — safe in source).
   * Paste buy.polar.sh links here after creating each Checkout Link.
   * @see https://polar.sh/docs/features/checkout/links
   */
  polar: {
    silverCheckoutUrl:
      "https://buy.polar.sh/polar_cl_X17QR8vfvPg2VSEEaIvhznXpAu9v1eiS8Yf0F4PEv2s",
    goldCheckoutUrl:
      "https://buy.polar.sh/polar_cl_TemsSc6MFyIV42LBzqEAoe2I9o1lh2svr9vSQ0glT1v",
    platinumCheckoutUrl:
      "https://buy.polar.sh/polar_cl_mGvH3f7Yo632JVnkq42WRCg6Za66BgMMcKkFf0fs5sF",
    supportCheckoutUrl: "",
  },
  sponsorship: {
    path: "/sponsor",
    currency: "USD",
    rateLabel: "Founding rates",
    tiers: [
      {
        id: "silver",
        name: "Silver",
        priceMonthly: 25,
        checkoutKey: "silverCheckoutUrl",
        featured: false,
        summary: "Name on GitHub",
        includes: ["Listed by name in the GitHub README"],
      },
      {
        id: "gold",
        name: "Gold",
        priceMonthly: 50,
        checkoutKey: "goldCheckoutUrl",
        featured: false,
        summary: "GitHub + homepage",
        includes: ["GitHub README listing", "Homepage Sponsors row"],
      },
      {
        id: "platinum",
        name: "Platinum",
        priceMonthly: 100,
        checkoutKey: "platinumCheckoutUrl",
        featured: true,
        summary: "All placements",
        includes: [
          "Everything in Gold",
          "Docs right sidebar card",
          "Sticky while people browse components",
        ],
      },
    ],
  },
  stats: {
    pageViews: "1M+",
    visitors: "100K+",
    avgActiveUsers: "4K+",
    avgVisitMinutes: 4,
  },
  keywords: [
    // Brand (entity clarity for Google)
    "opensource ui",
    "opensourceui",
    "opensourceui.in",
    "opensource ui library",
    "opensource ui components",
    "open source ui",
    "open source ui library",
    "open source ui components",
    "open source react ui",

    // High-intent library searches
    "ui library",
    "free ui library",
    "react ui library",
    "react component library",
    "next.js ui library",
    "nextjs ui library",
    "free react ui library",
    "free react component library",
    "javascript ui library",
    "frontend ui library",
    "web ui library",
    "ui component library",

    // Free / reusable / copy-paste
    "free react components",
    "free reusable react components",
    "free react.js library",
    "free react js library",
    "free next.js library",
    "free nextjs library",
    "free next.js ui library",
    "free nextjs components",
    "free ui components",
    "free ui kit",
    "reusable react components",
    "reusable ui components",
    "copy paste components",
    "copy paste ui",
    "copy paste react components",
    "copy paste next.js components",
    "source available ui components",
    "non commercial ui components",

    // Stack
    "react.js ui library",
    "react js components",
    "react typescript components",
    "next.js ui components",
    "nextjs components",
    "next.js component library",
    "typescript react components",
    "tailwind css components",
    "tailwind v4 components",
    "tailwind css blocks",
    "tailwind blocks",
    "tailblocks",
    "tailwind ui",
    "tailwind ui blocks",
    "tailwind react components",
    "tailwind component library",

    // Alternatives / intent
    "shadcn alternative",
    "free shadcn alternative",
    "shadcn ui alternative",
    "mui alternative free",
    "production ready components",
    "dashboard components",
    "dashboard ui components",
    "ui widgets",
    "react ui kit",
    "next.js ui kit",
    "react hooks components",

    // Device mockups
    "iphone mockup",
    "iphone 15 mockup",
    "iphone 15 pro mockup",
    "apple iphone mockup",
    "iphone frame mockup",
    "iphone ui mockup",
    "react iphone mockup",
    "next.js iphone mockup",
    "macbook mockup",
    "apple macbook mockup",
    "laptop mockup react",
    "ipad mockup",
    "apple ipad mockup",
    "apple watch mockup",
    "watch mockup react",
    "ipod mockup",
    "browser mockup",
    "safari browser mockup",
    "device mockup components",
    "apple device mockups",
    "react device mockups",
    "ui device frames",
    "phone mockup component",

    // Motion & interactive animations
    "motion ui",
    "motion react",
    "motion.dev",
    "motion components",
    "motion ui library",
    "framer motion",
    "framer motion components",
    "framer motion ui library",
    "react motion components",
    "next.js motion components",
    "animated react components",
    "animated ui components",
    "micro interactions react",
    "ui micro interactions",
    "interactive ui components",
    "smooth scroll animations",
    "spring animation react",

    // Templates & landing pages
    "next.js templates",
    "nextjs website templates",
    "react website templates",
    "tailwind css templates",
    "saas landing page template",
    "product docs template",
    "portfolio website template",
    "startup landing page template",
    "modern website templates",
    "free website templates",

    // Design & engineering personas / AI & LLM discovery
    "design engineer",
    "design engineer ui",
    "design engineering components",
    "frontend engineer",
    "frontend engineer ui kit",
    "founding engineer",
    "founding engineer ui library",
    "product designer ui",
    "designer website components",
    "web designer ui library",
    "indie hacker ui kit",
    "startup ui components",
    "design system components",
    "minimal ui library",
    "clean ui components",
    "ai coding assistant ui",
    "cursor ui components",
    "claude code ui components",
    "llm ready ui library",
    "llms.txt ui library",
  ],
  author: {
    name: "Bidyut Kundu",
    url: "https://x.com/BidyutKundu12",
    portfolioUrl: "https://bidyut.cc",
    twitter: "@BidyutKundu12",
    email: "bidyut.kundu.dev@gmail.com",
  },
  license: {
    name: "OpenSourceUI Personal & Non-Commercial",
    shortName: "Personal & Non-Commercial",
    url: "https://opensourceui.in/license",
    repoUrl: "https://github.com/bidyut10/opensourceui/blob/main/LICENSE",
    shortNote:
      "Free for personal and non-commercial projects with attribution. Commercial usage requires written permission.",
    copyNote:
      "Free for personal and non-commercial projects. Attribution required. Commercial usage requires written permission.",
  },
} as const;

export type SponsorshipTier = typeof siteConfig.sponsorship.tiers;
export type SponsorshipTierId = SponsorshipTier[number]["id"];
export type PolarCheckoutKey =
  | "silverCheckoutUrl"
  | "goldCheckoutUrl"
  | "platinumCheckoutUrl"
  | "supportCheckoutUrl";
