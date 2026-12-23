"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "motion/react";

import { Button } from "@/components/buttons/glossy-action-button";
import { PixelFadeBackground } from "@/components/background/pixel-fade-background";

export interface HomeCtaBannerProps {
  componentsHref?: string;
  templatesHref?: string;
  /** Pass your hero's handwriting font class if loaded (defaults to font-handwriting italic) */
  handwritingClassName?: string;
  className?: string;
}

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

/**
 * Hand-drawn dashed looped pointer arrow matching the hero CTA style.
 * Uses an animated SVG mask so the dash spacing stays crisp without stretching during reveal.
 */
function LoopedDashedArrow({
  prefersReducedMotion,
}: Readonly<{ prefersReducedMotion: boolean }>) {
  const maskId = useId().replace(/:/g, "");
  const loopPath =
    "M4 11C14 9 25 13 30 22C35 32 30 46 20 46C10 46 7 35 11 25C15 16 28 12.5 50 13";
  const headPath = "M47.5 7.5L56 13L48 18";

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 60 50"
      fill="none"
      aria-hidden="true"
      className="h-full w-full overflow-visible text-stone-400 opacity-70"
    >
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse">
          <motion.path
            d={loopPath}
            stroke="#ffffff"
            strokeWidth="5"
            strokeLinecap="round"
            initial={
              prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }
            }
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true, amount: "some" }}
            transition={{
              duration: 0.72,
              delay: 0.2,
              ease: EASE_OUT_EXPO,
            }}
          />
        </mask>
      </defs>

      {/* Dashed looped tail */}
      <path
        d={loopPath}
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeDasharray="4 4.5"
        mask={`url(#${maskId})`}
      />

      {/* Crisp solid arrowhead revealing right as the loop finishes */}
      <motion.path
        d={headPath}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={
          prefersReducedMotion
            ? { pathLength: 1, opacity: 1 }
            : { pathLength: 0, opacity: 0 }
        }
        whileInView={{ pathLength: 1, opacity: 1 }}
        viewport={{ once: true, amount: "some" }}
        transition={{
          pathLength: { duration: 0.24, delay: 0.72, ease: EASE_OUT_EXPO },
          opacity: { duration: 0.14, delay: 0.7 },
        }}
      />
    </svg>
  );
}

export function HomeCtaBanner({
  componentsHref = "/components",
  templatesHref = "/templates",
  handwritingClassName = "font-handwriting italic",
  className = "",
}: HomeCtaBannerProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <section
      aria-labelledby="home-cta-banner-heading"
      className={`mx-auto mt-24 w-full max-w-7xl px-4 sm:mt-32 sm:px-6 ${className}`.trim()}
    >
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
        className="relative isolate overflow-hidden rounded-3xl bg-black px-6 py-14 sm:px-12 sm:py-16 lg:py-20"
      >
        {/* Strictly contains PixelFadeBackground inside the banner even if it uses fixed/h-screen/w-screen internally */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden [contain:layout_paint] select-none [&>*]:absolute! [&>*]:inset-0! [&>*]:h-full! [&>*]:min-h-0! [&>*]:w-full! [&>*]:max-w-full!"
        >
          <PixelFadeBackground />
        </div>

        {/* Centered banner content */}
        <div className="relative z-10 mx-auto flex max-w-xl flex-col items-center text-center">
          <h2
            id="home-cta-banner-heading"
            className="text-3xl leading-[1.15] font-light tracking-tighter text-white sm:text-4xl lg:text-[42px]"
          >
            Start with a component,
            <span className="block">
              or a full{" "}
              <span className="bg-linear-to-r from-[#3982FE] to-[#0026ff] bg-clip-text font-serif font-normal tracking-normal text-transparent">
                template.
              </span>
            </span>
          </h2>

          <p className="mt-3.5 max-w-xl font-sans text-[14.5px] leading-relaxed font-normal tracking-tight text-stone-500 sm:text-[15px]">
            Copy-paste React, Tailwind, and Motion pieces built with care. Free
            for personal &amp; non-commercial projects with attribution, plus
            complete site templates when you want to move faster.
          </p>

          {/* Centered primary & secondary buttons with anchored handwritten callout */}
          <div className="mt-9 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
            <div className="relative flex w-full overflow-visible sm:inline-flex sm:w-auto">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-2 right-full mr-2.5 hidden items-start gap-1.5 select-none lg:flex"
              >
                <span
                  className={`mt-0.5 text-[16px] leading-none whitespace-nowrap text-stone-400 ${handwritingClassName}`}
                >
                  free &amp; copy-paste
                </span>
                <div className="h-11 w-14 shrink-0">
                  <LoopedDashedArrow
                    prefersReducedMotion={prefersReducedMotion}
                  />
                </div>
              </div>

              <Button
                variant="outline"
                href={componentsHref}
                className="w-full sm:w-auto"
              >
                Browse components
              </Button>
            </div>

            <Button
              variant="secondary"
              href={templatesHref}
              className="w-full sm:w-auto"
            >
              Browse templates
            </Button>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
