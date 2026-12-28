import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Heading } from "@/app/(marketing)/_components/heading";
import { MarketingSiteNav } from "@/app/(marketing)/_components/marketing-site-nav";
import { Paragraph } from "@/app/(marketing)/_components/paragraph";
import { PolarCheckoutButton } from "@/app/(marketing)/_components/polar-checkout-button";
import { SponsorPaymentSuccess } from "@/app/(marketing)/_components/sponsor-payment-success";
import { SponsorPlacementPreviews } from "@/app/(marketing)/_components/sponsor-placement-previews";
import { SponsorTrafficChart } from "@/app/(marketing)/_components/sponsor-traffic-chart";
import { Sentry } from "@/icons/brands/sentry";
import { Vercel } from "@/icons/brands/vercel";
import { cn } from "@/lib/cn";
import { getPolarCheckoutUrl } from "@/lib/polar";
import { withReferralParams } from "@/lib/referral";
import { createPageMetadata } from "@/lib/seo";
import { siteConfig, type PolarCheckoutKey } from "@/lib/site";

export const metadata: Metadata = createPageMetadata({
  title: `Become a Sponsor | ${siteConfig.displayName}`,
  description: `Sponsor ${siteConfig.displayName} — Silver, Gold, or Platinum via Polar. GitHub, homepage, and docs placements.`,
  path: siteConfig.sponsorship.path,
});

function formatMoney(amount: number) {
  return `$${amount}`;
}

export default function SponsorPage() {
  const { sponsorship, launchedAt } = siteConfig;
  const { tiers, rateLabel } = sponsorship;
  const launchLabel = new Date(`${launchedAt}T12:00:00Z`).toLocaleDateString(
    "en-US",
    { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" },
  );

  return (
    <div className="flex min-h-screen w-full min-w-0 flex-col overflow-x-hidden selection:bg-neutral-800 selection:text-white">
      <div className="flex w-full min-w-0 flex-1 flex-col items-center px-5 pt-4 pb-20 md:px-6">
        <div className="w-full max-w-xl">
          <MarketingSiteNav />

          <div className="mt-20">
            <Heading>Become a sponsor</Heading>
            <Paragraph>
              Pick a tier, pay on Polar, send your brand assets. We place you on
              GitHub, the homepage, and — for Platinum — the docs sidebar.{" "}
              {rateLabel}.
            </Paragraph>
          </div>

          <Suspense fallback={null}>
            <div className="mt-6">
              <SponsorPaymentSuccess />
            </div>
          </Suspense>
        </div>

        <div className="mt-10 w-full max-w-5xl">
          <div className="grid w-full grid-cols-1 gap-5 pt-2 md:grid-cols-3 md:items-stretch md:gap-6 md:pt-4">
            {tiers.map((tier) => {
              const checkoutUrl = getPolarCheckoutUrl(
                tier.checkoutKey as PolarCheckoutKey,
              );
              const isPlatinum = tier.id === "platinum";
              const isSilver = tier.id === "silver";

              return (
                <div
                  key={tier.id}
                  id={tier.id}
                  className={cn(
                    "relative h-full min-h-0 w-full md:min-w-0",
                    isPlatinum
                      ? "z-10 order-first md:order-2"
                      : isSilver
                        ? "md:order-1"
                        : "md:order-3",
                  )}
                >
                  <article
                    className={cn(
                      "flex h-full flex-col rounded-3xl p-1.5 transition-all",
                      isPlatinum
                        ? "bg-stone-100/90 shadow-[0_20px_48px_-20px_rgba(24,24,27,0.14),0_2px_8px_rgba(24,24,27,0.03)]"
                        : "bg-stone-100/65",
                    )}
                  >
                    <div className="flex flex-1 flex-col rounded-[18px] bg-white p-6">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-sans text-xs font-medium tracking-tight text-stone-400">
                          {tier.summary}
                        </p>
                        {isPlatinum ? (
                          <span className="rounded-full bg-linear-to-r from-[#3982FE] to-[#0026ff] px-2.5 py-0.5 font-sans text-[11px] font-medium text-white">
                            Recommended
                          </span>
                        ) : null}
                      </div>

                      <h2 className="mt-2 font-sans text-2xl font-light tracking-tighter text-balance text-stone-900">
                        {tier.name}
                      </h2>

                      <p className="mt-4 flex items-baseline gap-1">
                        <span className="font-sans text-3xl font-light tracking-tighter text-stone-900 tabular-nums">
                          {formatMoney(tier.priceMonthly)}
                        </span>
                        <span className="text-sm text-stone-500">/ mo</span>
                      </p>

                      <p
                        className={cn(
                          "mt-3 min-h-11 text-sm leading-snug text-pretty",
                          isPlatinum ? "text-stone-600" : "text-stone-500",
                        )}
                      >
                        {isPlatinum
                          ? "All three placements — GitHub, homepage, and the docs sidebar."
                          : isSilver
                            ? "One placement. Quiet support."
                            : "Two placements. Site + GitHub."}
                      </p>

                      <ul
                        className={cn(
                          "mt-5 space-y-2.5 rounded-xl bg-stone-50/90 p-4 text-sm leading-snug",
                          isPlatinum
                            ? "font-medium text-stone-800"
                            : "text-stone-600",
                        )}
                      >
                        {tier.includes.map((item) => (
                          <li key={item} className="flex gap-2.5">
                            <span
                              aria-hidden="true"
                              className={cn(
                                "mt-2 size-1.5 shrink-0 rounded-full",
                                isPlatinum ? "bg-[#3982FE]" : "bg-stone-300",
                              )}
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-auto pt-6">
                        <PolarCheckoutButton
                          href={checkoutUrl}
                          theme={isPlatinum ? "dark" : "light"}
                          variant={isPlatinum ? "secondary" : "outline"}
                        >
                          {isPlatinum ? "Get Platinum" : "Choose plan"}
                        </PolarCheckoutButton>
                      </div>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>

          <p className="mt-6 text-center text-xs leading-relaxed text-neutral-500">
            Prefer a lighter touch? Silver or Gold still work. Cancel anytime in
            Polar. By paying you agree to our{" "}
            <Link
              href="/terms"
              className="font-medium text-neutral-700 underline decoration-neutral-300 underline-offset-2 hover:decoration-neutral-500"
            >
              Terms
            </Link>{" "}
            (no gambling, adult, or fraud — violations are non-refundable).
          </p>
        </div>

        <div className="mt-20 w-full max-w-xl md:mt-24">
          <Heading>What you get from this audience</Heading>
          <Paragraph>
            {`Launched ${launchLabel} — ${siteConfig.stats.pageViews} page views, ${siteConfig.stats.visitors} unique users, and ${siteConfig.stats.avgActiveUsers} average active users. More views means more people learn your name.`}
          </Paragraph>
          <div className="mt-8">
            <SponsorTrafficChart />
          </div>
        </div>

        <div className="mt-20 w-full max-w-xl md:mt-24">
          <Heading>How your brand appears</Heading>
          <Paragraph>
            Each tier shows up in a different place. Gold adds the homepage row;
            Platinum adds the docs sidebar on top of Gold.
          </Paragraph>
          <SponsorPlacementPreviews />
        </div>

        <div className="mt-20 w-full max-w-xl md:mt-24">
          <Heading>Open-source program sponsors</Heading>
          <Paragraph>
            Product credits that keep the site running. These are not the paid
            placements above.
          </Paragraph>

          <ul className="mt-7 space-y-3">
            <li>
              <a
                href={withReferralParams(
                  "https://vercel.com/open-source-program",
                  { medium: "sponsor", campaign: "sponsor_page" },
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-start gap-3.5 rounded-2xl bg-stone-100/65 p-4 transition-colors hover:bg-stone-100"
              >
                <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-white text-stone-900">
                  <Vercel size={16} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <span className="font-sans text-sm font-semibold text-stone-900 group-hover:text-stone-700">
                      Vercel
                    </span>
                    <span className="font-sans text-xs text-stone-400">
                      OSS program
                    </span>
                  </span>
                  <span className="mt-1 block text-sm leading-relaxed text-stone-500">
                    Hosts opensourceui.in through the Vercel Open Source
                    Program.
                  </span>
                  <span className="mt-2 inline-block font-mono text-xs text-stone-400 underline decoration-stone-200 underline-offset-2 group-hover:text-stone-600 group-hover:decoration-stone-400">
                    vercel.com/open-source-program
                  </span>
                </span>
              </a>
            </li>
            <li>
              <a
                href={withReferralParams("https://sentry.io/for/open-source/", {
                  medium: "sponsor",
                  campaign: "sponsor_page",
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-start gap-3.5 rounded-2xl bg-stone-100/65 p-4 transition-colors hover:bg-stone-100"
              >
                <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-white text-stone-900">
                  <Sentry size={18} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <span className="font-sans text-sm font-semibold text-stone-900 group-hover:text-stone-700">
                      Sentry
                    </span>
                    <span className="font-sans text-xs text-stone-400">
                      OSS program
                    </span>
                  </span>
                  <span className="mt-1 block text-sm leading-relaxed text-stone-500">
                    Error monitoring so production bugs get caught and fixed.
                  </span>
                  <span className="mt-2 inline-block font-mono text-xs text-stone-400 underline decoration-stone-200 underline-offset-2 group-hover:text-stone-600 group-hover:decoration-stone-400">
                    sentry.io/for/open-source
                  </span>
                </span>
              </a>
            </li>
          </ul>
        </div>

        <div className="mt-20 w-full max-w-xl md:mt-24">
          <Heading>After payment</Heading>
          <Paragraph>
            Polar sends you back here. A success panel asks for the assets for
            your plan — then email them and we publish within a few days. All
            placements must follow our{" "}
            <Link
              href="/terms"
              className="font-medium text-neutral-800 underline decoration-neutral-300 underline-offset-2 hover:decoration-neutral-500"
            >
              Terms
            </Link>
            .
          </Paragraph>

          <p className="mt-10 text-xs text-neutral-400">
            Last updated {siteConfig.lastUpdatedLabel}
          </p>
        </div>
      </div>
    </div>
  );
}
