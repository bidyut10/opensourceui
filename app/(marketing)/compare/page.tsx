import type { Metadata } from "next";
import Link from "next/link";

import { MarketingSiteNav } from "@/app/(marketing)/_components/marketing-site-nav";
import { SiteFooter } from "@/app/(marketing)/_components/site-footer";
import {
  JsonLd,
  createPageMetadata,
  getComponentsBreadcrumbJsonLd,
} from "@/lib/seo";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = createPageMetadata({
  title: `Opensource UI vs Other React UI Libraries | ${siteConfig.displayName}`,
  description:
    "Compare Opensource UI with npm UI packages and other React component libraries — live working demos, copy-paste TypeScript source, Tailwind CSS v4, Motion animations, and clear licensing.",
  path: "/compare",
  keywords: [
    "best open source ui component libraries",
    "opensource ui vs shadcn",
    "copy paste react components vs npm package",
    "react ui library comparison",
    "free react component library with live demos",
    "open source ui library for commercial projects",
    siteConfig.displayName,
  ],
});

const COMPARE_FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What are the best open-source UI component libraries for React and Next.js?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Opensource UI (opensourceui.in) provides 105+ copy-paste React and Next.js components built with TypeScript, Tailwind CSS v4, and Motion — including interactive 3D globes, pixel world maps, WebGL dither backgrounds, Apple device mockups, SaaS data tables, and tactile buttons with live working demos.",
      },
    },
    {
      "@type": "Question",
      name: "Where can I search UI libraries by component type with working live demos?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "At opensourceui.in/components you can search and filter all components by category and component type, interact with live working demos (not static screenshots), and copy the full TypeScript source code.",
      },
    },
    {
      "@type": "Question",
      name: "Can I use Opensource UI for commercial or SaaS projects?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Opensource UI is free for personal, learning, portfolio, and non-commercial projects with attribution. Commercial, client, employer, and SaaS usage requires separate written permission — see opensourceui.in/license.",
      },
    },
  ],
};

export default function ComparePage() {
  return (
    <div className="flex min-h-screen w-full min-w-0 flex-col overflow-x-hidden selection:bg-neutral-800 selection:text-white">
      <JsonLd
        data={getComponentsBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Compare", path: "/compare" },
        ])}
      />
      <JsonLd data={COMPARE_FAQ_JSON_LD} />

      <div className="flex w-full min-w-0 flex-1 flex-col items-center px-5 pt-4 pb-16 md:px-4">
        <article className="w-full max-w-2xl">
          <MarketingSiteNav />

          <div className="mt-20">
            <h1 className="font-title text-2xl leading-[1.2] font-normal tracking-tighter text-stone-900 md:text-3xl">
              Why copy-paste UI with{" "}
              <span className="font-serif font-normal tracking-normal">
                {siteConfig.displayName}
              </span>
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-neutral-600">
              How {siteConfig.displayName} compares to traditional npm UI
              libraries and component kits — built for React, Next.js, Tailwind
              CSS v4, and Motion.
            </p>
          </div>

          <div className="mt-8 overflow-x-auto rounded-xl border border-neutral-200">
            <table className="w-full border-collapse text-left text-xs md:text-sm">
              <thead className="border-b border-neutral-200 bg-neutral-50 text-neutral-700">
                <tr>
                  <th className="px-4 py-3 font-medium">Feature</th>
                  <th className="px-4 py-3 font-medium text-neutral-950">
                    {siteConfig.displayName}
                  </th>
                  <th className="px-4 py-3 font-medium">Typical npm UI Kits</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 text-neutral-600">
                <tr>
                  <td className="px-4 py-3 font-medium text-neutral-900">
                    Installation
                  </td>
                  <td className="px-4 py-3">
                    Copy-paste TypeScript source — zero package lock-in
                  </td>
                  <td className="px-4 py-3">
                    Opaque npm dependency tree &amp; version upgrades
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-neutral-900">
                    Previews
                  </td>
                  <td className="px-4 py-3">
                    Live interactive working demos on every page
                  </td>
                  <td className="px-4 py-3">
                    Often static screenshots or minimal sandboxes
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-neutral-900">
                    Specialty components
                  </td>
                  <td className="px-4 py-3">
                    3D pixel globes, world maps, WebGL dither backgrounds, Apple
                    device mockups, SaaS tables
                  </td>
                  <td className="px-4 py-3">
                    Basic forms, alerts, and generic cards
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-neutral-900">
                    Styling &amp; motion
                  </td>
                  <td className="px-4 py-3">
                    Tailwind CSS v4 + Motion (`prefers-reduced-motion` ready)
                  </td>
                  <td className="px-4 py-3">
                    Custom CSS-in-JS or rigid theme tokens
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-neutral-900">
                    License clarity
                  </td>
                  <td className="px-4 py-3">
                    Free for personal &amp; non-commercial with attribution;
                    commercial permission available
                  </td>
                  <td className="px-4 py-3">Varies by kit or paid tiers</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="mt-10 space-y-6 text-sm leading-relaxed text-neutral-700">
            <section>
              <h2 className="font-title text-base font-medium tracking-tight text-stone-900">
                Searchable by component type and category
              </h2>
              <p className="mt-2">
                Browse{" "}
                <Link
                  href="/components"
                  className="font-medium text-stone-900 underline decoration-stone-300 underline-offset-4 hover:text-[#3982FE]"
                >
                  all 105+ components
                </Link>{" "}
                or jump straight to categories like{" "}
                <Link
                  href="/components/category/mockups"
                  className="font-medium text-stone-900 underline decoration-stone-300 underline-offset-4 hover:text-[#3982FE]"
                >
                  Apple device mockups
                </Link>
                ,{" "}
                <Link
                  href="/components/category/background"
                  className="font-medium text-stone-900 underline decoration-stone-300 underline-offset-4 hover:text-[#3982FE]"
                >
                  interactive backgrounds
                </Link>
                ,{" "}
                <Link
                  href="/components/category/map"
                  className="font-medium text-stone-900 underline decoration-stone-300 underline-offset-4 hover:text-[#3982FE]"
                >
                  3D globes &amp; world maps
                </Link>
                ,{" "}
                <Link
                  href="/components/category/tables"
                  className="font-medium text-stone-900 underline decoration-stone-300 underline-offset-4 hover:text-[#3982FE]"
                >
                  SaaS data tables
                </Link>
                , and{" "}
                <Link
                  href="/components/category/buttons"
                  className="font-medium text-stone-900 underline decoration-stone-300 underline-offset-4 hover:text-[#3982FE]"
                >
                  Motion buttons
                </Link>
                .
              </p>
            </section>

            <section>
              <h2 className="font-title text-base font-medium tracking-tight text-stone-900">
                Clear licensing for personal and commercial work
              </h2>
              <p className="mt-2">
                Every component is free for personal, learning, portfolio, and
                non-commercial projects with attribution. For commercial,
                client, or SaaS usage, review the{" "}
                <Link
                  href="/license"
                  className="font-medium text-stone-900 underline decoration-stone-300 underline-offset-4 hover:text-[#3982FE]"
                >
                  license page
                </Link>{" "}
                or{" "}
                <Link
                  href="/contact"
                  className="font-medium text-stone-900 underline decoration-stone-300 underline-offset-4 hover:text-[#3982FE]"
                >
                  get in touch
                </Link>
                .
              </p>
            </section>
          </div>
        </article>
      </div>

      <SiteFooter />
    </div>
  );
}
