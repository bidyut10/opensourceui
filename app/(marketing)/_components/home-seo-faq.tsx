"use client";

import { useId, useState, type ReactNode } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { siteConfig } from "@/lib/site";

type FaqItem = Readonly<{
  id: string;
  question: string;
  answer: ReactNode;
}>;

const EASE_DRAWER = [0.32, 0.72, 0, 1] as const;
const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

const INLINE_LINK_CLASS =
  "font-medium text-stone-900 underline decoration-stone-300 underline-offset-[3px] transition-colors duration-200 hover:text-[#3982FE] hover:decoration-[#3982FE]/50";

const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: "paid",
    question: `Are ${siteConfig.displayName} components free to use?`,
    answer: (
      <>
        Yes, for personal, learning, portfolio, and non-commercial hobby
        projects with visible attribution to{" "}
        <Link href="/license" className={INLINE_LINK_CLASS}>
          {siteConfig.displayName}
        </Link>
        . Commercial, client, company, and SaaS usage requires separate written
        permission.
      </>
    ),
  },
  {
    id: "install",
    question: "Do I need to install an npm package?",
    answer: (
      <>
        No. Open any piece under{" "}
        <Link href="/components" className={INLINE_LINK_CLASS}>
          components
        </Link>
        , copy the TypeScript file into your React or Next.js codebase, and own
        it. Rename props, delete what you do not need, or restyle freely with
        Tailwind CSS.
      </>
    ),
  },
  {
    id: "commercial",
    question: "Can I use components in client, company, or SaaS projects?",
    answer: (
      <>
        Not under the free license. The{" "}
        <Link href="/license" className={INLINE_LINK_CLASS}>
          Personal &amp; Non-Commercial License
        </Link>{" "}
        covers personal, learning, portfolio, and hobby projects with
        attribution. Commercial, client, employer, and SaaS usage requires
        separate written permission — reach out via{" "}
        <Link href="/contact" className={INLINE_LINK_CLASS}>
          contact
        </Link>
        .
      </>
    ),
  },
  {
    id: "code",
    question: "Is the code clean enough for production?",
    answer: (
      <>
        Yes. Everything is TypeScript-first with readable props, Tailwind CSS
        utilities, and{" "}
        <span className="font-mono text-[12px] text-stone-700">motion</span>{" "}
        only where animations exist. No mystery runtime, and motion respects{" "}
        <span className="font-mono text-[12px] text-stone-700">
          prefers-reduced-motion
        </span>
        .
      </>
    ),
  },
  {
    id: "categories",
    question: "What types of UI components are included?",
    answer: (
      <>
        Over 105 copy-paste React and Next.js components across 30+ categories:
        animated Motion buttons, inputs, OTP fields, forms, sortable SaaS data
        tables, 3D pixel globes, Robinson-projection world maps, WebGL dither
        and canvas backgrounds, Apple device mockups (iPhone, MacBook, iPad,
        Watch, iPod, browser), macOS docks, notifications, loaders, widgets,
        calendars, galleries, accordions, social cards, and audio players — all
        built with TypeScript and Tailwind CSS v4.
      </>
    ),
  },
  {
    id: "demos",
    question: "Can I interact with working live demos before copying code?",
    answer: (
      <>
        Yes. Every component page on{" "}
        <Link href="/components" className={INLINE_LINK_CLASS}>
          Opensource UI
        </Link>{" "}
        runs an interactive, live React demo alongside its full TypeScript
        source code, usage snippet, and license details — not static
        screenshots. You can also search and filter all components by category
        or component type.
      </>
    ),
  },
  {
    id: "light",
    question: "Why is the showcase light mode?",
    answer: (
      <>
        {`${siteConfig.displayName} stays on one quiet, paper-white stage so device mockups, spacing, and subtle motion stay legible across the catalog. Because the source lives in your repo, adding dark mode variants in your own app takes minutes.`}
      </>
    ),
  },
  {
    id: "compare",
    question: `How is ${siteConfig.displayName} different from shadcn or Material UI?`,
    answer: (
      <>
        {`It is not a primitive kit replacement. ${siteConfig.displayName} focuses on realistic hardware mockups, interactive widgets, and expressive UI pieces that pair cleanly alongside shadcn/ui or any Tailwind setup.`}
      </>
    ),
  },
];

/**
 * Bare SVG plus-to-minus icon with no background wrapper.
 * The vertical stroke rotates cleanly into the horizontal bar.
 */
function AnimatedPlusMinusIcon({
  isOpen,
  prefersReducedMotion,
}: Readonly<{
  isOpen: boolean;
  prefersReducedMotion: boolean;
}>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={`size-4 shrink-0 transition-colors duration-200 ${
        isOpen
          ? "text-[#3982FE]"
          : "text-stone-400 group-hover/faq:text-stone-900"
      }`}
    >
      <path
        d="M3 8H13"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <motion.path
        d="M8 3V13"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        initial={false}
        animate={{
          rotate: isOpen ? 90 : 0,
          opacity: isOpen ? 0 : 1,
        }}
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : {
                rotate: { duration: 0.3, ease: EASE_DRAWER },
                opacity: {
                  duration: isOpen ? 0.16 : 0.2,
                  delay: isOpen ? 0.08 : 0,
                  ease: "easeOut",
                },
              }
        }
        style={{ transformBox: "fill-box", transformOrigin: "center" }}
      />
    </svg>
  );
}

export function HomeSeoFaq({
  className = "",
}: Readonly<{ className?: string }>) {
  const baseId = useId();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <section
      aria-labelledby="home-faq-heading"
      className={`mx-auto mt-24 w-full max-w-7xl px-4 sm:mt-32 sm:px-6 ${className}`.trim()}
    >
      <div className="">
        <h2
          id="home-faq-heading"
          className="text-center text-3xl leading-[1.2] font-light tracking-tighter text-stone-900 sm:text-4xl"
        >
          Common questions
          <span className="block">
            about the{" "}
            <span className="bg-linear-to-r from-[#3982FE] to-[#0026ff] bg-clip-text font-serif font-normal tracking-normal text-transparent">
              library
            </span>{" "}
            and its usage.
          </span>
        </h2>

        <p className="mt-3 text-center text-[15px] leading-relaxed font-normal tracking-tight text-stone-500">
          Clear answers on licensing, attribution, copy-paste usage, templates,
          and how components are built.
        </p>
      </div>

      {/* Single-column list with no backgrounds or card chrome */}
      <div className="mt-10 divide-y divide-stone-100 border-y border-stone-100">
        {FAQ_ITEMS.map((item) => {
          const isOpen = openId === item.id;
          const panelId = `${baseId}-${item.id}-panel`;
          const buttonId = `${baseId}-${item.id}-button`;

          return (
            <div key={item.id}>
              <h3>
                <button
                  type="button"
                  id={buttonId}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() =>
                    setOpenId((current) =>
                      current === item.id ? null : item.id,
                    )
                  }
                  className="group/faq flex w-full cursor-pointer items-center justify-between gap-6 py-5.5 text-left outline-none focus-visible:text-[#3982FE] sm:py-6"
                >
                  <span
                    className={`font-sans text-[15.5px] leading-snug tracking-[-0.012em] transition-colors duration-200 sm:text-[16.5px] ${
                      isOpen
                        ? "font-medium text-stone-950"
                        : "font-normal text-stone-700 group-hover/faq:text-stone-950"
                    }`}
                  >
                    {item.question}
                  </span>

                  <AnimatedPlusMinusIcon
                    isOpen={isOpen}
                    prefersReducedMotion={prefersReducedMotion}
                  />
                </button>
              </h3>

              <AnimatePresence initial={false}>
                {isOpen ? (
                  <motion.div
                    key={panelId}
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    initial={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { height: 0, opacity: 0 }
                    }
                    animate={
                      prefersReducedMotion
                        ? { opacity: 1, transition: { duration: 0.15 } }
                        : {
                            height: "auto",
                            opacity: 1,
                            transition: {
                              height: { duration: 0.34, ease: EASE_DRAWER },
                              opacity: {
                                duration: 0.24,
                                delay: 0.05,
                                ease: EASE_OUT_EXPO,
                              },
                            },
                          }
                    }
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0, transition: { duration: 0.12 } }
                        : {
                            height: 0,
                            opacity: 0,
                            transition: {
                              opacity: { duration: 0.14, ease: "easeIn" },
                              height: {
                                duration: 0.26,
                                delay: 0.04,
                                ease: EASE_DRAWER,
                              },
                            },
                          }
                    }
                    className="overflow-hidden"
                  >
                    <p className="max-w-2xl pr-10 pb-6 font-sans text-[14px] leading-[1.68] font-normal text-stone-500 sm:text-[14.5px]">
                      {item.answer}
                    </p>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}
