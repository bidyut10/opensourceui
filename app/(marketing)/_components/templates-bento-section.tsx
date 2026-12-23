"use client";

import type { SVGProps } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";

import { MorphingChevronArrow } from "@/components/buttons/glossy-action-button";
import {
  DEFAULT_TEMPLATE_ITEMS,
  type TemplateCardLayout,
  type TemplateShowcaseItem,
} from "@/lib/templates/templates";

export {
  DEFAULT_TEMPLATE_ITEMS,
  type TemplateCardLayout,
  type TemplateShowcaseItem,
};

export interface TemplatesBentoSectionProps {
  /** Pass your real templates and /public showcase images */
  items?: readonly TemplateShowcaseItem[];
  /** Destination for the right-aligned header link */
  browseHref?: string;
  className?: string;
}

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

/**
 * Exact hero mouse cursor path in solid color, rotated 90° clockwise
 * so it points up-right (↗) like an ArrowUpRight cue.
 */
function HeroCursorUpRightIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      {...props}
    >
      <g transform="rotate(90 12 12)">
        <path
          d="M4.46 6.76Q3.5 3.5 6.76 4.46L18.24 7.84Q21.5 8.8 19.2 10.02L15.67 11.89Q13.2 13.2 11.89 15.67L10.02 19.2Q8.8 21.5 7.84 18.24Z"
          fill="currentColor"
        />
      </g>
    </svg>
  );
}

/**
 * Editorial asymmetric rhythm built for 16:10 webpage heroes:
 * Row 1: [12-col split — copy left, full hero preview right]
 * Row 2: [7-col wide canvas (coming soon)] + [5-col framed inset card (coming soon)]
 * Row 3: [12-col reversed split — full hero preview left, copy right]
 */

const LAYOUT_SPAN_CLASSES: Record<TemplateCardLayout, string> = {
  "split-right": "lg:col-span-12",
  "wide-canvas": "lg:col-span-7",
  "framed-editorial": "lg:col-span-5",
  "split-left": "lg:col-span-12",
};

/**
 * Clean macOS browser window for all templates:
 * quiet window chrome on top, and either the live template screenshot
 * or a subtle centered "Coming soon" canvas below.
 */
function MacBrowserPreview({
  title,
  previewUrl,
  imageSrc,
  imageAlt,
  sizes,
  roundedClassName,
  shadowClassName,
}: Readonly<{
  title: string;
  previewUrl?: string;
  imageSrc?: string;
  imageAlt?: string;
  sizes: string;
  roundedClassName: string;
  shadowClassName: string;
}>) {
  return (
    <div
      className={`relative flex aspect-[16/10] w-full flex-col overflow-hidden bg-white select-none ${roundedClassName} ${shadowClassName}`}
    >
      {/* Minimal macOS browser toolbar */}
      <div className="flex h-7 shrink-0 items-center justify-between border-b border-stone-100 bg-[#FBFBFB] px-3 sm:h-8 sm:px-3.5">
        <div aria-hidden="true" className="flex w-10 items-center gap-1.5">
          <span className="size-[7px] rounded-full bg-[#FF5F57]/75" />
          <span className="size-[7px] rounded-full bg-[#FEBC2E]/75" />
          <span className="size-[7px] rounded-full bg-[#28C840]/75" />
        </div>

        <span className="max-w-[60%] truncate rounded-md bg-stone-100/80 px-2.5 py-0.5 font-sans text-[10px] font-normal tracking-[-0.01em] text-stone-400">
          {previewUrl ?? "opensourceui.in"}
        </span>

        {/* Equal-width spacer so the URL stays optically centered */}
        <span aria-hidden="true" className="w-10" />
      </div>

      {/* Viewport */}
      {imageSrc ? (
        <div className="relative flex-1 overflow-hidden bg-white">
          <Image
            src={imageSrc}
            alt={imageAlt ?? `${title} template preview`}
            fill
            sizes={sizes}
            className="object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/tile:scale-[1.015]"
          />
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center bg-white px-6 text-center">
          <span className="font-sans text-xs font-normal tracking-tight text-stone-400 transition-colors duration-300 group-hover/tile:text-stone-600">
            Coming soon
          </span>
        </div>
      )}
    </div>
  );
}

function TemplateCard({
  item,
  index,
  prefersReducedMotion,
}: {
  item: TemplateShowcaseItem;
  index: number;
  prefersReducedMotion: boolean;
}) {
  const isSplit = item.layout === "split-right" || item.layout === "split-left";
  const isSplitLeft = item.layout === "split-left";
  const isComingSoon = item.status === "coming-soon" || !item.imageSrc;

  return (
    <motion.article
      initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{
        duration: 0.45,
        delay: Math.min(index * 0.05, 0.16),
        ease: EASE_OUT_EXPO,
      }}
      className={`group/tile relative overflow-hidden rounded-2xl ${item.surfaceClassName} ${LAYOUT_SPAN_CLASSES[item.layout]}`}
    >
      {/* Stretched full-card link only for live templates */}
      {!isComingSoon && item.href ? (
        <Link
          href={item.href}
          aria-label={`View ${item.title} template`}
          className="absolute inset-0 z-20 rounded-2xl focus-visible:ring-2 focus-visible:ring-[#3982FE]/40 focus-visible:outline-none focus-visible:ring-inset"
        />
      ) : null}

      {/* Variant 1 & 4: Full-width editorial split (copy on one side, spacious 16:10 browser hero on the other) */}
      {isSplit ? (
        <div className="pointer-events-none relative z-10 grid grid-cols-1 lg:grid-cols-12">
          {/* Copy column */}
          <div
            className={`flex flex-col justify-start p-6 sm:p-8 lg:col-span-4 lg:p-9 ${
              isSplitLeft ? "lg:order-2" : "lg:order-1"
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="truncate text-xl font-normal tracking-tight text-stone-900 transition-colors duration-200 group-hover/tile:text-stone-950 sm:text-2xl">
                {item.title}
              </h3>

              {!isComingSoon ? (
                <span className="inline-flex shrink-0 items-center justify-center p-1 text-stone-400 transition-colors duration-200 group-hover/tile:text-[#3982FE]">
                  <HeroCursorUpRightIcon className="h-[18px] w-[18px] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/tile:translate-x-0.5 group-hover/tile:-translate-y-0.5" />
                </span>
              ) : null}
            </div>

            <p className="mt-2 truncate text-[14px] font-normal text-stone-500">
              {item.description}
            </p>
          </div>

          {/* Spacious 16:10 browser stage */}
          <div
            className={`flex items-end px-5 pb-0 sm:px-8 lg:col-span-8 lg:pt-8 ${
              isSplitLeft
                ? "lg:order-1 lg:pr-2 lg:pl-8"
                : "lg:order-2 lg:pr-8 lg:pl-2"
            }`}
          >
            <MacBrowserPreview
              title={item.title}
              previewUrl={item.previewUrl}
              imageSrc={item.imageSrc}
              imageAlt={item.imageAlt}
              sizes="(max-width: 1024px) 100vw, 760px"
              roundedClassName="rounded-t-xl"
              shadowClassName="shadow-[0_14px_34px_-18px_rgba(24,24,27,0.16)]"
            />
          </div>
        </div>
      ) : null}

      {/* Variant 2: Wide 7-col canvas — top bar + full-width bottom-anchored 16:10 browser hero */}
      {item.layout === "wide-canvas" ? (
        <div className="pointer-events-none relative z-10 flex h-full flex-col justify-between">
          <div className="flex items-center justify-between gap-4 px-5 pt-5 sm:px-6 sm:pt-6">
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-[15px] font-medium tracking-tight text-stone-900">
                {item.title}
              </h3>
              <p className="mt-1 truncate text-[13px] font-normal text-stone-500">
                {item.description}
              </p>
            </div>

            {!isComingSoon ? (
              <span className="inline-flex shrink-0 items-center justify-center p-1 text-stone-400 transition-colors duration-200 group-hover/tile:text-[#3982FE]">
                <HeroCursorUpRightIcon className="h-[18px] w-[18px] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/tile:translate-x-0.5 group-hover/tile:-translate-y-0.5" />
              </span>
            ) : null}
          </div>

          <div className="mt-5 px-5 sm:px-6">
            <MacBrowserPreview
              title={item.title}
              previewUrl={item.previewUrl}
              imageSrc={item.imageSrc}
              imageAlt={item.imageAlt}
              sizes="(max-width: 1024px) 100vw, 680px"
              roundedClassName="rounded-t-xl"
              shadowClassName="shadow-[0_12px_30px_-16px_rgba(24,24,27,0.15)]"
            />
          </div>
        </div>
      ) : null}

      {/* Variant 3: 5-col studio card — full inset 16:10 browser hero on top + clean editorial footer below */}
      {item.layout === "framed-editorial" ? (
        <div className="pointer-events-none relative z-10 flex h-full flex-col justify-between p-5 sm:p-6">
          <MacBrowserPreview
            title={item.title}
            previewUrl={item.previewUrl}
            imageSrc={item.imageSrc}
            imageAlt={item.imageAlt}
            sizes="(max-width: 1024px) 100vw, 480px"
            roundedClassName="rounded-xl"
            shadowClassName="shadow-[0_10px_28px_-14px_rgba(24,24,27,0.14)]"
          />

          <div className="mt-5 flex items-center justify-between gap-4">
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-[15px] font-medium tracking-tight text-stone-900">
                {item.title}
              </h3>
              <p className="mt-1 truncate text-[13px] font-normal text-stone-500">
                {item.description}
              </p>
            </div>

            {!isComingSoon ? (
              <span className="inline-flex shrink-0 items-center justify-center p-1 text-stone-400 transition-colors duration-200 group-hover/tile:text-[#3982FE]">
                <HeroCursorUpRightIcon className="h-[18px] w-[18px] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/tile:translate-x-0.5 group-hover/tile:-translate-y-0.5" />
              </span>
            ) : null}
          </div>
        </div>
      ) : null}
    </motion.article>
  );
}

export function TemplatesBentoSection({
  items = DEFAULT_TEMPLATE_ITEMS,
  browseHref = "/templates",
  className = "",
}: TemplatesBentoSectionProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <section
      aria-labelledby="templates-showcase-heading"
      className={`mx-auto mt-24 w-full max-w-7xl px-4 sm:mt-32 sm:px-6 ${className}`.trim()}
    >
      {/* Header matching CategoryBentoSection's editorial rhythm */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-lg">
          <h2
            id="templates-showcase-heading"
            className="text-3xl leading-[1.12] font-light tracking-tighter text-stone-900 sm:text-4xl"
          >
            Ship faster with
            <span className="block">
              ready-made{" "}
              <span className="bg-linear-to-r from-[#3982FE] to-[#0026ff] bg-clip-text font-serif font-normal tracking-normal text-transparent">
                templates.
              </span>
            </span>
          </h2>

          <p className="mt-3 text-[15px] leading-relaxed font-normal tracking-tight text-stone-500">
            Complete website templates crafted with the same attention to
            motion, spacing, and detail — ready to customize and launch.
          </p>
        </div>

        <Link
          href={browseHref}
          className="group inline-flex shrink-0 items-center gap-1.5 text-[14px] font-medium tracking-[-0.01em] text-stone-900 transition-colors duration-200 hover:text-[#3982FE]"
        >
          <span>Browse all templates</span>
          <MorphingChevronArrow size={14} />
        </Link>
      </div>

      {/* Mixed editorial bento sized cleanly for webpage hero screenshots */}
      <div className="mt-9 grid grid-cols-1 gap-4 lg:grid-cols-12">
        {items.map((item, idx) => (
          <TemplateCard
            key={item.id}
            item={item}
            index={idx}
            prefersReducedMotion={prefersReducedMotion}
          />
        ))}
      </div>
    </section>
  );
}
