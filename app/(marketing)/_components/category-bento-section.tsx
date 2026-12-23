"use client";

import { useEffect, useState, type ReactNode, type SVGProps } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";

import { PhoneMockupCard } from "@/components/mockups/phone-mockup-card";
import { AppleWatchMockupCard } from "@/components/mockups/apple-watch-mockup-card";
import { IpodMockupCard } from "@/components/mockups/apple-ipod-mockup-card";
import { AnalogClockWidget } from "@/components/widgets/analog-clock-widget";
import { JournalWritingCard } from "@/components/text/journal-writing-card";
import { AnnotatedText } from "@/components/text/annotated-text";

import { MorphingChevronArrow } from "@/components/buttons/glossy-action-button";
import { WatchShowcaseScreen } from "./watch-showcase-screen";
import { IpodShowcaseScreen } from "./ipod-showcase-screen";
import { GardenButterfliesBackground } from "@/components/background/garden-butterflies-background";
import Image from "next/image";
import { ChatBubbleNotificationBanner } from "@/components/notifications/chat-bubble-notification-banner";
import { AudioRecorderWidget } from "@/components/widgets/audio-recorder-widget";
import { DailyActivityCalendarWidget } from "@/components/widgets/daily-activity-calendar-widget";
import { ThreadsPostCard } from "@/components/socials/threads-post-card";
import { IosMapLocationWidget } from "@/components/widgets/ios-map-location-widget";

export type ShowcaseSlotId =
  | "iphone"
  | "backgrounds"
  | "notifications"
  | "ipod"
  | "widgets"
  | "notes"
  | "text"
  | "watch"
  | "browser";

export interface ShowcaseTileConfig {
  id: ShowcaseSlotId;
  title: string;
  href: string;
  gridClassName: string;
  surfaceClassName: string;
  fullBleed?: boolean;
}

export interface CategoryBentoSectionProps {
  /** Override any default live preview by slot id */
  slots?: Partial<Record<ShowcaseSlotId, ReactNode>>;
  /** Destination for the right-aligned header link */
  browseHref?: string;
  className?: string;
}

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

/**
- Exact hero mouse cursor path in solid color, rotated 90° clockwise
- so it points up-right (↗) like an ArrowUpRight cue.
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
- Mirrored 12-col architectural layout with distinct pattern-free studio surfaces:
- Rows 1–2: [iPhone 4×2] + [Backgrounds 8×1 / (Laptop 4×1 + iPod 4×1)]
- Rows 3–4: [Widgets 7×1 / (Watch 3×1 + Browser 4×1)] + [Notes 7fr / Text 3fr (5×2)]
 */
const SHOWCASE_TILES: readonly ShowcaseTileConfig[] = [
  {
    id: "iphone",
    title: "iPhone",
    href: "/components/phone",
    gridClassName:
      "min-h-[440px] sm:col-span-1 lg:col-span-4 lg:row-span-2 lg:min-h-0",
    surfaceClassName:
      "bg-linear-to-b from-[#EDF4FF] via-[#F5F9FF] to-[#FAFBFD]",
  },
  {
    id: "backgrounds",
    title: "Backgrounds",
    href: "/components/garden-butterflies-background",
    gridClassName: "min-h-[290px] sm:col-span-2 lg:col-span-8 lg:min-h-0",
    surfaceClassName:
      "bg-linear-to-b from-[#F3F8FE] via-[#F9FBFE] to-[#FFFFFF]",
    fullBleed: true,
  },
  {
    id: "notifications",
    title: "Notifications",
    href: "/components/chat-bubble-notification",
    gridClassName: "min-h-[290px] sm:col-span-1 lg:col-span-4 lg:min-h-0",
    surfaceClassName:
      "bg-linear-to-br from-[#F9F6F0] via-[#F5F1E8] to-[#EDE8DC]",
  },
  {
    id: "ipod",
    title: "iPod",
    href: "/components/ipod",
    gridClassName: "min-h-[290px] sm:col-span-1 lg:col-span-4 lg:min-h-0",
    surfaceClassName:
      "bg-linear-to-b from-[#EEF1F5] via-[#E8EDF3] to-[#E1E7EF]",
  },
  {
    id: "widgets",
    title: "Widgets",
    href: "/components/compass",
    gridClassName: "min-h-[280px] sm:col-span-2 lg:col-span-7 lg:min-h-0",
    surfaceClassName:
      "bg-linear-to-br from-[#FBF3E7] via-[#F7ECDD] to-[#EFE2CE]",
  },
  {
    id: "notes",
    title: "Notes",
    href: "/components/journal-writing",
    gridClassName:
      "min-h-[540px] sm:col-span-1 lg:col-span-5 lg:row-span-2 lg:min-h-0",
    surfaceClassName:
      "bg-linear-to-b from-[#FAF8F3] via-[#F7F4EC] to-[#F2EEE4]",
  },
  {
    id: "watch",
    title: "Apple Watch",
    href: "/components/apple-watch",
    gridClassName: "min-h-[290px] sm:col-span-1 lg:col-span-3 lg:min-h-0",
    surfaceClassName:
      "bg-linear-to-br from-[#EAF5F0] via-[#F1F8F5] to-[#E4F2EC]",
  },
  {
    id: "browser",
    title: "Socials",
    href: "/components/threads-post",
    gridClassName: "min-h-[290px] sm:col-span-2 lg:col-span-4 lg:min-h-0",
    surfaceClassName:
      "bg-linear-to-br from-[#E8F2FF] via-[#F1F7FE] to-[#E6F3F2]",
  },
] as const;

const ANNOTATED_VARIANTS = [
  { variant: "wavy", color: "text-blue-300" },
  { variant: "highlight", color: "text-amber-100" },
  { variant: "underline", color: "text-cyan-200" },
  { variant: "doubleUnderline", color: "text-emerald-200" },
  { variant: "arrow", color: "text-rose-300" },
] as const;

function CyclingAnnotatedText() {
  const reducedMotion = Boolean(useReducedMotion());
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reducedMotion) return;

    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % ANNOTATED_VARIANTS.length);
    }, 2600);

    return () => window.clearInterval(timer);
  }, [reducedMotion]);

  const active = reducedMotion
    ? ANNOTATED_VARIANTS[0]
    : ANNOTATED_VARIANTS[index];

  return (
    <AnnotatedText variant={active.variant} color={active.color}>
      hand-drawn
    </AnnotatedText>
  );
}

function renderDefaultSlot(id: ShowcaseSlotId): ReactNode {
  switch (id) {
    case "iphone":
      return (
        <div className="flex h-full w-full items-end justify-center px-6">
          <div className="flex w-full shrink-0 origin-bottom translate-y-20 justify-center sm:translate-y-24">
            <PhoneMockupCard color="orange">
              <div className="relative h-full w-full">
                <Image
                  src="/images/background/background7.webp"
                  alt=""
                  fill
                  sizes="320px"
                  className="object-cover"
                />
              </div>
            </PhoneMockupCard>
          </div>
        </div>
      );

    case "backgrounds":
      return (
        <div className="relative h-full w-full overflow-hidden">
          <GardenButterfliesBackground />
        </div>
      );

    case "notifications":
      return (
        <div className="flex h-full w-full items-center justify-center px-3">
          <div className="w-full max-w-[360px] shrink-0 origin-center scale-[0.82] sm:scale-[0.9]">
            <ChatBubbleNotificationBanner />
          </div>
        </div>
      );

    case "ipod":
      return (
        <div className="flex h-full w-full items-center justify-center">
          <div className="shrink-0 origin-center scale-[0.56] sm:scale-[0.8]">
            <IpodMockupCard variant="black">
              <IpodShowcaseScreen />
            </IpodMockupCard>
          </div>
        </div>
      );

    case "widgets":
      return (
        <div className="flex h-full w-full items-center justify-center">
          <div className="grid shrink-0 origin-center scale-[0.64] grid-cols-2 place-items-center gap-4 sm:flex sm:scale-[0.66] sm:items-center sm:gap-4 xl:scale-[0.8]">
            <AnalogClockWidget />
            <DailyActivityCalendarWidget />
            <IosMapLocationWidget />
            <AudioRecorderWidget />
          </div>
        </div>
      );

    case "notes":
      return (
        <div className="flex h-full w-full items-center justify-center px-3">
          <div className="w-[380px] max-w-full shrink-0 origin-center scale-[0.86] sm:scale-[0.92]">
            <JournalWritingCard />
          </div>
        </div>
      );

    case "text":
      return (
        <div className="flex h-full w-full items-center justify-center px-4">
          <p className="text-center text-base font-normal tracking-tight text-stone-400 sm:text-2xl">
            Crafted with <CyclingAnnotatedText /> emphasis.
          </p>
        </div>
      );

    case "watch":
      return (
        <div className="flex h-full w-full items-center justify-center">
          <div className="shrink-0 origin-center scale-[0.48] sm:scale-[0.8]">
            <AppleWatchMockupCard variant="black">
              <WatchShowcaseScreen />
            </AppleWatchMockupCard>
          </div>
        </div>
      );

    case "browser":
      return (
        <div className="flex h-full w-full items-center justify-center">
          <div className="w-[520px] shrink-0 origin-center scale-[0.66] sm:scale-[0.8]">
            <ThreadsPostCard />
          </div>
        </div>
      );
  }
}

export function CategoryBentoSection({
  slots,
  browseHref = "/components",
  className = "",
}: CategoryBentoSectionProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <section
      aria-labelledby="component-showcase-heading"
      className={`mx-auto mt-24 w-full max-w-7xl px-4 sm:mt-32 sm:px-6 ${className}`.trim()}
    >
      {/* Category header — shares the hero's light sans + blue serif gradient */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-lg">
          <h2
            id="component-showcase-heading"
            className="text-3xl leading-[1.2] font-light tracking-tighter text-stone-900 sm:text-4xl"
          >
            Explore components
            <span className="block">
              across different{" "}
              <span className="bg-linear-to-r from-[#3982FE] to-[#0026ff] bg-clip-text font-serif font-normal tracking-normal text-transparent">
                categories.
              </span>
            </span>
          </h2>

          <p className="mt-3 text-[15px] leading-relaxed font-normal tracking-tight text-stone-500">
            Device mockups, interactive widgets, writing cards, and backgrounds
            <br /> and jump into any category and copy straight into your React
            or Next.js project.
          </p>
        </div>

        <Link
          href={browseHref}
          className="group inline-flex shrink-0 items-center gap-1.5 text-[14px] font-medium tracking-[-0.01em] text-stone-900 transition-colors duration-200 hover:text-[#3982FE]"
        >
          <span>Browse all components</span>
          <MorphingChevronArrow size={14} />
        </Link>
      </div>

      {/* Fully clickable gallery tiles with distinct studio backdrops */}
      <div className="mt-9 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:auto-rows-[336px] lg:grid-cols-12">
        {SHOWCASE_TILES.map((item, idx) => {
          if (item.id === "notes") {
            const notesContent = slots?.notes ?? renderDefaultSlot("notes");
            const textContent = slots?.text ?? renderDefaultSlot("text");

            return (
              <div
                key={item.id}
                className={`grid grid-rows-[minmax(0,7fr)_minmax(0,3fr)] gap-3.5 ${item.gridClassName}`}
              >
                {/* 7-ratio Notes card */}
                <motion.article
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: "some" }}
                  transition={{
                    duration: 0.45,
                    delay: Math.min(idx * 0.04, 0.16),
                    ease: EASE_OUT_EXPO,
                  }}
                  className={`group/tile relative flex min-h-0 cursor-pointer flex-col overflow-hidden rounded-2xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${item.surfaceClassName}`}
                >
                  <Link
                    href={item.href}
                    aria-label="Browse Notes components"
                    className="absolute inset-0 z-20 rounded-2xl focus-visible:ring-2 focus-visible:ring-[#3982FE]/40 focus-visible:outline-none focus-visible:ring-inset"
                  />

                  <div className="pointer-events-none relative z-10 flex items-center justify-between px-4 pt-3.5">
                    <span className="text-[13px] font-normal tracking-tight text-stone-600 transition-colors duration-200 group-hover/tile:text-stone-950">
                      Notes
                    </span>

                    <span className="inline-flex items-center justify-center p-1 text-stone-400 transition-colors duration-200 group-hover/tile:text-[#3982FE]">
                      <HeroCursorUpRightIcon className="h-5 w-5 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/tile:translate-x-0.5 group-hover/tile:-translate-y-0.5" />
                    </span>
                  </div>

                  <div className="pointer-events-none relative z-0 flex flex-1 items-center justify-center overflow-hidden px-4 pb-4 select-none">
                    {notesContent}
                  </div>
                </motion.article>

                {/* 3-ratio Text card */}
                <motion.article
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: "some" }}
                  transition={{
                    duration: 0.45,
                    delay: Math.min((idx + 1) * 0.04, 0.2),
                    ease: EASE_OUT_EXPO,
                  }}
                  className="group/tile relative flex min-h-0 cursor-pointer flex-col overflow-hidden rounded-2xl bg-linear-to-br from-[#F4F5F6] via-[#F8F9FA] to-[#EDEFF2] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                >
                  <Link
                    href="/components/annotated-text"
                    aria-label="Browse Text components"
                    className="absolute inset-0 z-20 rounded-2xl focus-visible:ring-2 focus-visible:ring-[#3982FE]/40 focus-visible:outline-none focus-visible:ring-inset"
                  />

                  <div className="pointer-events-none relative z-10 flex items-center justify-between px-4 pt-3.5">
                    <span className="text-[13px] font-normal tracking-tight text-stone-600 transition-colors duration-200 group-hover/tile:text-stone-950">
                      Text
                    </span>

                    <span className="inline-flex items-center justify-center p-1 text-stone-400 transition-colors duration-200 group-hover/tile:text-[#3982FE]">
                      <HeroCursorUpRightIcon className="h-5 w-5 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/tile:translate-x-0.5 group-hover/tile:-translate-y-0.5" />
                    </span>
                  </div>

                  <div className="pointer-events-none relative z-0 flex flex-1 items-center justify-center overflow-hidden px-4 pb-4 select-none">
                    {textContent}
                  </div>
                </motion.article>
              </div>
            );
          }

          const content = slots?.[item.id] ?? renderDefaultSlot(item.id);
          const isEdgeCropped = item.id === "iphone";

          return (
            <motion.article
              key={item.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{
                duration: 0.45,
                delay: Math.min(idx * 0.04, 0.16),
                ease: EASE_OUT_EXPO,
              }}
              className={`group/tile relative flex cursor-pointer flex-col overflow-hidden rounded-2xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${item.surfaceClassName} ${item.gridClassName}`}
            >
              {/* Stretched card link makes the entire tile clickable */}
              <Link
                href={item.href}
                aria-label={`Browse ${item.title} components`}
                className="absolute inset-0 z-20 rounded-2xl focus-visible:ring-2 focus-visible:ring-[#3982FE]/40 focus-visible:outline-none focus-visible:ring-inset"
              />

              {/* Top label + solid hero cursor rotated to up-right (↗) */}
              <div className="pointer-events-none relative z-10 flex items-center justify-between px-4 pt-3.5">
                <span className="text-[13px] font-normal tracking-tight text-stone-600 transition-colors duration-200 group-hover/tile:text-stone-950">
                  {item.title}
                </span>

                <span className="inline-flex items-center justify-center p-1 text-stone-400 transition-colors duration-200 group-hover/tile:text-[#3982FE]">
                  <HeroCursorUpRightIcon className="h-5 w-5 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/tile:translate-x-0.5 group-hover/tile:-translate-y-0.5" />
                </span>
              </div>

              {/* Preview stage */}
              {item.fullBleed ? (
                <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none">
                  {content}
                </div>
              ) : isEdgeCropped ? (
                <div className="pointer-events-none relative z-0 flex-1 overflow-hidden select-none">
                  {content}
                </div>
              ) : (
                <div className="pointer-events-none relative z-0 flex flex-1 items-center justify-center overflow-hidden px-4 pb-4 select-none">
                  {content}
                </div>
              )}
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
