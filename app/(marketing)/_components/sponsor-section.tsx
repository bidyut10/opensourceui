"use client";

import { useId, type SVGProps } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";

import { withReferralParams } from "@/lib/referral";

export interface SponsorSectionProps {
  /** Link for the sponsor CTA chip (e.g., siteConfig.sponsorship.path) */
  sponsorHref?: string;
  /** Inline leading label */
  heading?: string;
  /** Handwritten note centered below the dotted bracket under Vercel + Sentry */
  ossProgramLabel?: string;
  /** Label for the inline open sponsor chip */
  emptySlotLabel?: string;
  /** Handwritten note shown to the right of the open sponsor chip on desktop */
  sponsorNote?: string;
  className?: string;
}

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

function VercelMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 76 65"
      fill="none"
      aria-hidden="true"
      {...props}
    >
      <path d="M37.5274 0L75.0548 65H0L37.5274 0Z" fill="currentColor" />
    </svg>
  );
}

function SentryMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 36 32"
      fill="none"
      aria-hidden="true"
      {...props}
    >
      <path
        d="M12.75 12.48L18 3.38L32.5 28.5H22A18.5 18.5 0 0 0 12.75 12.48Z"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.75 19.41A10.5 10.5 0 0 1 14 28.5H3.5L6.1 24"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PlusMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      {...props}
    >
      <path
        d="M8 3.75V12.25M3.75 8H12.25"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Hand-drawn dotted curly brace spanning strictly under Vercel + Sentry.
 */
function DottedBracket({ reducedMotion }: { reducedMotion: boolean }) {
  const maskId = useId().replace(/:/g, "");
  const bracePath =
    "M4 2C4 8.5 11 9.5 24 9.5H67C74 9.5 76.5 12 78 16.5C79.5 12 82 9.5 89 9.5H132C145 9.5 152 8.5 152 2";

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 156 18"
      fill="none"
      className="h-[18px] w-[156px] overflow-visible text-stone-900 opacity-45"
    >
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse">
          <motion.path
            d={bracePath}
            stroke="#ffffff"
            strokeWidth="5"
            strokeLinecap="round"
            initial={reducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{
              duration: 0.72,
              delay: 0.44,
              ease: EASE_OUT_EXPO,
            }}
          />
        </mask>
      </defs>

      <path
        d={bracePath}
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="3.2 3.8"
        mask={`url(#${maskId})`}
      />
    </svg>
  );
}

/**
 * Mirrored hand-drawn dashed looped arrow pointing left into the sponsor chip.
 */
function LoopedDashedArrowLeft({ reducedMotion }: { reducedMotion: boolean }) {
  const maskId = useId().replace(/:/g, "");
  const loopPath =
    "M56 11C46 9 35 13 30 22C25 32 30 46 40 46C50 46 53 35 49 25C45 16 32 12.5 10 13";
  const headPath = "M12.5 7.5L4 13L12 18";

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 60 50"
      fill="none"
      className="h-full w-full overflow-visible text-stone-900 opacity-50"
    >
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse">
          <motion.path
            d={loopPath}
            stroke="#ffffff"
            strokeWidth="5"
            strokeLinecap="round"
            initial={reducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{
              duration: 0.72,
              delay: 0.52,
              ease: EASE_OUT_EXPO,
            }}
          />
        </mask>
      </defs>

      <path
        d={loopPath}
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeDasharray="4 4.5"
        mask={`url(#${maskId})`}
      />

      <motion.path
        d={headPath}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={
          reducedMotion
            ? { opacity: 1, pathLength: 1 }
            : { opacity: 0, pathLength: 0 }
        }
        animate={{ opacity: 1, pathLength: 1 }}
        transition={{
          pathLength: { duration: 0.24, delay: 1.0, ease: EASE_OUT_EXPO },
          opacity: { duration: 0.14, delay: 0.98 },
        }}
      />
    </svg>
  );
}

const SPONSORS = [
  {
    name: "Vercel",
    href: withReferralParams("https://vercel.com/open-source-program", {
      medium: "sponsor",
      campaign: "hero",
    }),
    icon: <VercelMark className="h-3 w-auto shrink-0 text-zinc-900" />,
  },
  {
    name: "Sentry",
    href: withReferralParams("https://sentry.io/for/open-source/", {
      medium: "sponsor",
      campaign: "hero",
    }),
    icon: <SentryMark className="h-3.5 w-auto shrink-0 text-zinc-900" />,
  },
] as const;

export function SponsorSection({
  sponsorHref = "/sponsor",
  heading = "Sponsored by",
  ossProgramLabel = "open source program",
  emptySlotLabel = "Add your logo",
  sponsorNote = "3 spots open",
  className = "",
}: SponsorSectionProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <motion.section
      initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay: 0.34, ease: EASE_OUT_EXPO }}
      aria-label="Sponsors"
      className={`mx-auto mt-10 flex w-full justify-center px-4 ${className}`.trim()}
    >
      {/* Single horizontal row aligned to the 32px chip height */}
      <div className="flex flex-nowrap items-start justify-center gap-x-1.5 gap-y-4 sm:flex-wrap sm:gap-x-3">
        <span className="hidden h-8 items-center text-xs font-normal tracking-tight whitespace-nowrap text-zinc-400 sm:flex">
          {heading}
        </span>

        {/* Group 1: Borderless inline Vercel + Sentry chips with dotted brace below */}
        <div className="inline-flex shrink-0 flex-col items-center">
          <div className="inline-flex items-center gap-1.5 sm:gap-2">
            {SPONSORS.map((sponsor) => (
              <a
                key={sponsor.name}
                href={sponsor.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex h-8 items-center gap-1.5 rounded-lg bg-zinc-950/[0.04] px-2.5 text-[12.5px] font-medium tracking-tight text-zinc-800 inset-shadow-2xs inset-shadow-white/80 transition-colors duration-200 hover:bg-zinc-950/[0.075] hover:text-zinc-950 sm:px-3 sm:text-[13px]"
              >
                {sponsor.icon}
                <span>{sponsor.name}</span>
              </a>
            ))}
          </div>

          <div
            aria-hidden="true"
            className="mt-1 flex flex-col items-center select-none"
          >
            <DottedBracket reducedMotion={prefersReducedMotion} />
            <motion.span
              initial={prefersReducedMotion ? false : { opacity: 0, y: -2 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.68, ease: EASE_OUT_EXPO }}
              className="font-handwriting mt-0.5 text-[15px] leading-none whitespace-nowrap text-zinc-500 italic"
            >
              {ossProgramLabel}
            </motion.span>
          </div>
        </div>

        {/* Subtle divider aligned to the 32px chip row */}
        <span aria-hidden="true" className="hidden h-8 items-center sm:flex">
          <span className="h-3.5 w-px bg-zinc-200/90" />
        </span>

        {/* Group 2: Inline sponsor chip with floating dashed looped arrow + note on the right */}
        <div className="relative inline-flex shrink-0 overflow-visible">
          <Link
            href={sponsorHref}
            className="group inline-flex h-8 items-center gap-1.5 rounded-lg bg-zinc-950/[0.025] px-2.5 text-[12.5px] font-normal tracking-tight text-zinc-500 transition-colors duration-200 hover:text-[#3982FE] sm:pr-3"
          >
            <span className="inline-flex h-4 w-4 items-center justify-center rounded-md bg-zinc-950/[0.06] text-zinc-500 transition-colors duration-200 group-hover:text-[#3982FE]">
              <PlusMark className="h-3 w-3" />
            </span>
            <span className="whitespace-nowrap">{emptySlotLabel}</span>
          </Link>

          <div
            className="pointer-events-none absolute top-1 left-full ml-2 hidden items-start gap-1.5 select-none lg:flex xl:ml-3"
            aria-hidden="true"
          >
            <div className="h-10 w-12 shrink-0">
              <LoopedDashedArrowLeft reducedMotion={prefersReducedMotion} />
            </div>

            <motion.span
              initial={prefersReducedMotion ? false : { opacity: 0, x: 4 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.46, ease: EASE_OUT_EXPO }}
              className="font-handwriting mt-0.5 text-[16px] leading-none whitespace-nowrap text-zinc-700 italic"
            >
              {sponsorNote}
            </motion.span>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
