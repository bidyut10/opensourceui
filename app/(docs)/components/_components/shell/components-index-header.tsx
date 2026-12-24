"use client";

import Link from "next/link";

import { GithubRepoLink } from "@/app/_shared/github-repo-link";
import { Tooltip } from "@/app/_shared/tooltip";
import { Button } from "@/components/buttons/glossy-action-button";
import { LogoIcon } from "@/app/(marketing)/_components/logo";
import { Sentry } from "@/icons/brands/sentry";
import { Vercel } from "@/icons/brands/vercel";
import { withReferralParams } from "@/lib/referral";
import { clearScrollPosition } from "@/lib/navigation/scroll-memory";
import { clearShowcaseScroll } from "@/lib/showcase/scroll-restoration";
import { siteConfig } from "@/lib/site";

import { DuotonePlusIcon } from "../shared/duotone-icons";

/**
 * Floating transparent blurred navbar for `/components`:
 * max-w-7xl, flush logo + wordmark left, GitHub pill + sponsor box + primary CTA right.
 */
export function ComponentsIndexHeader({
  mode = "components",
}: Readonly<{ mode?: "components" | "templates" }> = {}) {
  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-30 w-full bg-white/55 backdrop-blur-xl">
      <div className="pointer-events-auto mx-auto flex h-14 w-full max-w-7xl items-center justify-between gap-3 px-4 md:px-6">
        <Link
          href="/"
          onClick={() => {
            clearScrollPosition("/");
            clearShowcaseScroll();
          }}
          aria-label="Opensource UI home"
          className="inline-flex shrink-0 cursor-pointer items-center gap-2 py-1"
        >
          <LogoIcon className="size-6 shrink-0" />
          <span className="hidden font-sans text-lg font-medium tracking-tighter whitespace-nowrap text-stone-900 md:inline">
            {`${siteConfig.displayName}`}
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden md:flex">
            <GithubRepoLink />
          </div>

          <div className="flex h-9 items-center gap-1 rounded-xl bg-neutral-100/80 p-1 backdrop-blur-md">
            <Tooltip label="Vercel" side="bottom">
              <a
                href={withReferralParams(
                  "https://vercel.com/open-source-program",
                  { medium: "sponsor", campaign: "navbar" },
                )}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Sponsored by Vercel"
                className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg bg-white/90 text-neutral-900 transition-colors hover:bg-white"
              >
                <Vercel size={13} />
              </a>
            </Tooltip>
            <Tooltip label="Sentry" side="bottom">
              <a
                href={withReferralParams("https://sentry.io", {
                  medium: "sponsor",
                  campaign: "navbar",
                })}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Sponsored by Sentry"
                className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg bg-white/90 text-neutral-900 transition-colors hover:bg-white"
              >
                <Sentry size={14} />
              </a>
            </Tooltip>
            <Link
              href={siteConfig.sponsorship.path}
              prefetch
              aria-label="Add your logo as a sponsor"
              className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg bg-neutral-200/75 px-2 font-sans text-xs font-medium whitespace-nowrap text-neutral-800 transition-colors hover:text-[#3982FE]"
            >
              <DuotonePlusIcon size={13} />
              <span className="hidden md:inline">Add your logo</span>
            </Link>
          </div>

          <Button
            href={mode === "templates" ? "/components" : "/templates"}
            variant="primary"
            size="sm"
            withArrow
            className="h-9 shrink-0 cursor-pointer"
          >
            {mode === "templates" ? "Browse Components" : "Browse Templates"}
          </Button>
        </div>
      </div>
    </header>
  );
}
