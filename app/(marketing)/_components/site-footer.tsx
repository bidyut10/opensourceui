"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";

import { siteConfig } from "@/lib/site";
import { GardenButterfliesBackground } from "@/components/background/garden-butterflies-background";

export interface FooterLinkItem {
  label: string;
  href: string;
  external?: boolean;
}

export interface SiteFooterProps {
  /** Contact email used for the one-click copy control */
  email?: string;
  /** External profile URLs */
  githubUrl?: string;
  twitterUrl?: string;
  productHuntUrl?: string;
  className?: string;
}

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

const LIBRARY_LINKS: readonly FooterLinkItem[] = [
  { label: "All Components", href: "/components" },
  { label: "Templates", href: "/templates" },
  { label: "iPhone Mockup", href: "/components/phone" },
  { label: "Compass Widget", href: "/components/compass" },
  { label: "Journal Card", href: "/components/journal-writing" },
];

const PROJECT_LINKS: readonly FooterLinkItem[] = [
  { label: "About", href: "/about" },
  { label: "Sponsor", href: siteConfig.sponsorship.path },
  { label: "Contact", href: "/contact" },
  { label: "License", href: "/license" },
  { label: "Terms of Use", href: "/terms" },
  { label: "Copyright & DMCA", href: "/dmca" },
  { label: "Privacy", href: "/privacy" },
];

/**
 * Solid dual-tone copy -> check SVG transition:
 * layered solid sheets collapse cleanly into a solid tinted badge while the checkmark draws in.
 */
function AnimatedDuotoneCopyIcon({
  copied,
  prefersReducedMotion,
}: Readonly<{
  copied: boolean;
  prefersReducedMotion: boolean;
}>) {
  return (
    <span className="relative flex size-4 shrink-0 items-center justify-center">
      <AnimatePresence mode="wait" initial={false}>
        {copied ? (
          <motion.svg
            key="duotone-check"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="none"
            aria-hidden="true"
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { scale: 0.72, opacity: 0 }
            }
            animate={{ scale: 1, opacity: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { scale: 0.72, opacity: 0 }
            }
            transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
            className="size-4 text-[#3982FE]"
          >
            <motion.circle
              cx="10"
              cy="10"
              r="8.25"
              fill="currentColor"
              fillOpacity="0.24"
              initial={prefersReducedMotion ? false : { scale: 0.6 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
              style={{ transformOrigin: "10px 10px" }}
            />
            <motion.path
              d="M6.6 10.3L8.95 12.6L13.5 7.65"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={
                prefersReducedMotion
                  ? { pathLength: 1, opacity: 1 }
                  : { pathLength: 0, opacity: 0 }
              }
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{
                pathLength: {
                  duration: 0.28,
                  delay: 0.05,
                  ease: EASE_OUT_EXPO,
                },
                opacity: { duration: 0.12, delay: 0.04 },
              }}
            />
          </motion.svg>
        ) : (
          <motion.svg
            key="duotone-copy"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="none"
            aria-hidden="true"
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { scale: 0.82, opacity: 0 }
            }
            animate={{ scale: 1, opacity: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { scale: 0.82, opacity: 0 }
            }
            transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
            className="size-4 text-white/45 transition-colors duration-200 group-hover:text-[#3982FE]"
          >
            <motion.rect
              x="2.75"
              y="2.75"
              width="9.75"
              height="9.75"
              rx="2.4"
              fill="currentColor"
              fillOpacity="0.35"
              initial={prefersReducedMotion ? false : { x: 1.5, y: 1.5 }}
              animate={{ x: 0, y: 0 }}
              exit={prefersReducedMotion ? undefined : { x: 1.5, y: 1.5 }}
              transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
            />
            <rect
              x="7.5"
              y="7.5"
              width="9.75"
              height="9.75"
              rx="2.4"
              fill="currentColor"
            />
          </motion.svg>
        )}
      </AnimatePresence>
    </span>
  );
}

function FooterLinkColumn({
  heading,
  links,
}: Readonly<{
  heading: string;
  links: readonly FooterLinkItem[];
}>) {
  return (
    <div>
      <h3 className="font-sans text-[12px] font-medium tracking-tight text-white/45">
        {heading}
      </h3>
      <ul className="mt-3.5 space-y-2.5">
        {links.map((item) => (
          <li key={item.label}>
            <Link
              href={item.href}
              target={item.external ? "_blank" : undefined}
              rel={item.external ? "noopener noreferrer" : undefined}
              className="inline-block font-sans text-[14px] font-normal tracking-[-0.01em] text-white/75 transition-colors duration-200 hover:text-[#3982FE] focus-visible:text-[#3982FE] focus-visible:outline-none"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SiteFooter({
  email = "bidyut.kundu.dev@gmail.com",
  githubUrl = "https://github.com/bidyut10",
  twitterUrl = "https://x.com/BidyutKundu12",
  productHuntUrl = "https://www.producthunt.com",
  className = "",
}: SiteFooterProps) {
  const wordmarkGradientId = useId();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);
  const bottomStageRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: bottomStageRef,
    offset: ["start end", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.45,
  });

  const wordmarkY = useTransform(smoothProgress, [0, 1], ["78%", "0%"]);
  const wordmarkOpacity = useTransform(
    smoothProgress,
    [0, 0.7, 1],
    [0.15, 0.85, 1],
  );

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  const socialLinks: readonly FooterLinkItem[] = [
    { label: "GitHub", href: githubUrl, external: true },
    { label: "X (Twitter)", href: twitterUrl, external: true },
    { label: "Product Hunt", href: productHuntUrl, external: true },
  ];

  const year = new Date().getFullYear();

  return (
    <footer
      aria-label="Site footer"
      className={`relative left-1/2 mt-24 mb-0 flex min-h-screen w-screen -translate-x-1/2 flex-col justify-between overflow-x-clip rounded-t-[40px] bg-[#09090B] pt-20 pb-0 sm:mt-32 sm:pt-24 md:rounded-t-[80px] lg:pt-28 ${className}`.trim()}
    >
      {/* Main footer content aligned inside max-w-7xl */}
      <div className="relative z-20 mx-auto w-full max-w-7xl px-4 pt-36 sm:px-6">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-8">
          {/* Left closing note, maker credit, and copyable email */}
          <div className="max-w-md lg:col-span-5">
            <h2 className="text-3xl leading-[1.15] font-light tracking-tighter text-white sm:text-4xl">
              Thanks for{" "}
              <span className="font-serif font-normal tracking-normal text-white">
                stopping by.
              </span>
            </h2>

            <p className="mt-3 font-sans text-[14.5px] leading-relaxed font-normal tracking-tight text-white/60">
              Source-available React components crafted with care for the small
              details. Free for personal &amp; non-commercial projects with
              attribution.
            </p>

            {/* Credit stacked directly above email */}
            <div className="mt-8">
              <p className="font-sans text-[12.5px] font-normal tracking-tight text-white/45">
                Built &amp; designed by{" "}
                <Link
                  href="https://bidyut.cc"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-white/85 transition-colors duration-200 hover:text-[#3982FE] focus-visible:text-[#3982FE] focus-visible:outline-none"
                >
                  Bidyut Kundu
                </Link>
              </p>

              <button
                type="button"
                onClick={handleCopyEmail}
                aria-label={copied ? "Email copied" : `Copy ${email}`}
                className="group mt-1.5 inline-flex cursor-pointer items-center gap-2 font-sans text-[14.5px] font-medium tracking-[-0.01em] text-white transition-colors duration-200 hover:text-[#3982FE] focus-visible:text-[#3982FE] focus-visible:outline-none"
              >
                <span>{email}</span>
                <AnimatedDuotoneCopyIcon
                  copied={copied}
                  prefersReducedMotion={prefersReducedMotion}
                />
              </button>
            </div>
          </div>

          {/* Right link columns */}
          <nav
            aria-label="Footer navigation"
            className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-6 lg:col-start-7"
          >
            <FooterLinkColumn heading="Library" links={LIBRARY_LINKS} />
            <FooterLinkColumn heading="Project" links={PROJECT_LINKS} />
            <FooterLinkColumn heading="Connect" links={socialLinks} />
          </nav>
        </div>

        {/* Quiet copyright row aligned on max-w-7xl */}
        <div className="mt-14 flex flex-col gap-1 text-[12px] font-normal tracking-tight text-white/40 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} OpenSourceUI. All rights reserved.</p>
          <p>Last updated {siteConfig.lastUpdatedLabel}</p>
        </div>
      </div>

      {/* Full-width bottom stage pinned flush to the bottom with zero white gap */}
      <div
        ref={bottomStageRef}
        className="relative mt-16 flex min-h-[260px] w-full max-w-full items-end overflow-hidden pb-0 select-none sm:mt-20 sm:min-h-[320px] lg:min-h-[380px]"
      >
        {/* Edge-to-edge OPENSOURCEUI wordmark rising smoothly from the bottom on scroll */}
        <div
          aria-hidden="true"
          className="pointer-events-none relative z-0 w-full max-w-full overflow-hidden px-5 pb-8 sm:px-30 sm:pb-3 lg:pb-4"
        >
          <motion.div
            style={
              prefersReducedMotion
                ? undefined
                : { y: wordmarkY, opacity: wordmarkOpacity }
            }
            className="will-change-transform"
          >
            <svg
              viewBox="0 0 1000 132"
              preserveAspectRatio="xMidYMax meet"
              className="block h-auto w-full max-w-full"
            >
              <defs>
                <linearGradient
                  id={wordmarkGradientId}
                  x1="0%"
                  y1="0%"
                  x2="0%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.05" />
                  <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.018" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                </linearGradient>
              </defs>
              <text
                x="500"
                y="118"
                textAnchor="middle"
                textLength="992"
                lengthAdjust="spacingAndGlyphs"
                fill={`url(#${wordmarkGradientId})`}
                className="font-sans text-[134px] font-semibold tracking-[-0.04em] uppercase"
              >
                OPENSOURCEUI
              </text>
            </svg>
          </motion.div>
        </div>

        {/* Full-screen butterfly garden layered flush to the bottom in front of the wordmark */}
        <div className="pointer-events-none absolute bottom-0 left-1/2 z-10 h-full w-full min-w-[560px] -translate-x-1/2 sm:inset-x-0 sm:left-0 sm:min-w-0 sm:translate-x-0">
          <GardenButterfliesBackground />
        </div>
      </div>
    </footer>
  );
}
