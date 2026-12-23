"use client";

import { useEffect, useMemo, useRef, useState, type SVGProps } from "react";
import Image from "next/image";
import Link from "next/link";
import { useReducedMotion } from "motion/react";

import { ProductHunt } from "@/icons/brands/producthunt";
import { Twitter } from "@/icons/brands/twitter";
import { HOME_REVIEWS } from "@/lib/home/testimonials";
import type { HomeReview, ReviewPlatform } from "@/lib/home/testimonials";

export interface FeedbackItem {
  id: string;
  quote: string;
  name: string;
  /** Role, company, or @handle shown under the name */
  subtitle?: string;
  platform: ReviewPlatform;
  /** Optional /public image path — falls back to clean initials if omitted */
  avatar?: string;
  /** Optional link to the original post */
  href?: string;
}

export interface HomeTestimonialsProps {
  /** Override featured reviews (defaults to HOME_REVIEWS) */
  reviews?: readonly HomeReview[];
  /** Short 1-line X / community comments mixed automatically into the vertical tracks */
  extraFeedback?: readonly FeedbackItem[];
  /** Set false if you render a custom heading outside this component */
  showHeader?: boolean;
  className?: string;
}

type CardVariant = "hero" | "tall" | "compact";

interface StyledFeedbackCard {
  item: FeedbackItem;
  variant: CardVariant;
}

const VERTICAL_FADE_MASK =
  "linear-gradient(to bottom, transparent 0%, rgba(0, 0, 0, 0.35) 5%, #000 13%, #000 87%, rgba(0, 0, 0, 0.35) 95%, transparent 100%)";

const CARD_SURFACE_CLASS =
  "bg-white shadow-[0_0_0_1px_rgba(28,25,23,0.04),0_2px_6px_-1px_rgba(28,25,23,0.035),0_6px_14px_-6px_rgba(28,25,23,0.04)] transition-shadow duration-200 hover:shadow-[0_0_0_1px_rgba(28,25,23,0.065),0_4px_10px_-2px_rgba(28,25,23,0.05),0_10px_20px_-8px_rgba(28,25,23,0.05)]";

/**
 * Replace these with real 1-line replies from X or Product Hunt as they come in.
 * Long quotes and short 1-liners balance automatically across the 5 / 4 / 3 uneven columns.
 */
export const DEFAULT_EXTRA_FEEDBACK: readonly FeedbackItem[] = [];

/**
 * Soft dual-tone typographic quote mark used in the top-right corner of Product Hunt cards.
 */
function DuotoneQuoteIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      {...props}
    >
      <path
        d="M5.25 13.75C5.25 9.85 7.4 6.95 10.65 5.65C11.15 5.45 11.65 5.9 11.45 6.4C10.9 7.75 10.65 9.05 10.75 10.2C11.95 10.65 12.75 11.8 12.75 13.25C12.75 15.15 11.2 16.7 9.3 16.7C7.05 16.7 5.25 15.4 5.25 13.75Z"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path
        d="M13.5 13.75C13.5 9.85 15.65 6.95 18.9 5.65C19.4 5.45 19.9 5.9 19.7 6.4C19.15 7.75 18.9 9.05 19 10.2C20.2 10.65 21 11.8 21 13.25C21 15.15 19.45 16.7 17.55 16.7C15.3 16.7 13.5 15.4 13.5 13.75Z"
        fill="currentColor"
        fillOpacity="0.22"
      />
      <path
        d="M6.4 11.4C6.85 9.15 8.15 7.35 10.1 6.35M11.65 13.3C11.65 14.6 10.6 15.6 9.3 15.6"
        stroke="currentColor"
        strokeOpacity="0.34"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        d="M14.65 11.4C15.1 9.15 16.4 7.35 18.35 6.35M19.9 13.3C19.9 14.6 18.85 15.6 17.55 15.6"
        stroke="currentColor"
        strokeOpacity="0.46"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
    </svg>
  );
}

function DuotoneMailIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      {...props}
    >
      <rect
        x="3"
        y="5.25"
        width="18"
        height="13.5"
        rx="3"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M4.5 7.5 10.8 12.1a2 2 0 0 0 2.4 0L19.5 7.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PlatformMark({ platform }: Readonly<{ platform: ReviewPlatform }>) {
  if (platform === "product-hunt") {
    return (
      <ProductHunt
        size={14}
        className="shrink-0 text-[#DA552F] opacity-80 transition-opacity duration-200 group-hover/card:opacity-100"
        aria-label="Product Hunt"
      />
    );
  }
  if (platform === "email") {
    return (
      <DuotoneMailIcon
        className="size-3.5 shrink-0 text-stone-400 transition-colors duration-200 group-hover/card:text-stone-700"
        aria-label="Email"
      />
    );
  }

  return (
    <Twitter
      size={12}
      className="shrink-0 text-stone-400 transition-colors duration-200 group-hover/card:text-stone-900"
      aria-label="X"
    />
  );
}

/**
 * Normalizes and distributes reviews + 1-line comments across 3 uneven columns (5 / 4 / 3)
 * while interleaving tall editorial cards with compact notes so heights vary organically.
 */
function buildUnevenColumns(
  reviews: readonly HomeReview[],
  extraFeedback: readonly FeedbackItem[],
): {
  desktopColumns: [
    StyledFeedbackCard[],
    StyledFeedbackCard[],
    StyledFeedbackCard[],
  ];
  mobileStream: StyledFeedbackCard[];
} {
  const normalized: FeedbackItem[] = [
    ...reviews.map((review, index) => ({
      id: `review-${index}-${review.name}`,
      quote: review.quote,
      name: review.name,
      subtitle: review.role,
      platform: review.platform,
      avatar: review.avatar,
      href: review.href,
    })),
    ...extraFeedback,
  ];

  const longItems = normalized.filter((item) => item.quote.length > 95);
  const shortItems = normalized.filter((item) => item.quote.length <= 95);

  const interleaved: FeedbackItem[] = [];
  const maxLen = Math.max(longItems.length, shortItems.length);
  for (let i = 0; i < maxLen; i += 1) {
    if (longItems[i]) interleaved.push(longItems[i]);
    if (shortItems[i]) interleaved.push(shortItems[i]);
  }

  const buckets: [FeedbackItem[], FeedbackItem[], FeedbackItem[]] = [
    [],
    [],
    [],
  ];

  longItems.forEach((item, idx) => {
    buckets[idx % 3].push(item);
  });

  shortItems.forEach((item, idx) => {
    const targetCol = (idx + 1) % 3;
    const col = buckets[targetCol];
    const insertAt = Math.min(idx % (col.length + 1), col.length);
    col.splice(insertAt, 0, item);
  });

  if (interleaved.length > 0) {
    buckets.forEach((col, colIdx) => {
      if (col.length === 0) {
        col.push(interleaved[colIdx % interleaved.length]);
      }
    });
  }

  const styleItem = (
    item: FeedbackItem,
    colIdx: number,
  ): StyledFeedbackCard => {
    if (item.quote.length <= 95) {
      return { item, variant: "compact" };
    }
    return { item, variant: colIdx === 0 ? "hero" : "tall" };
  };

  const desktopColumns: [
    StyledFeedbackCard[],
    StyledFeedbackCard[],
    StyledFeedbackCard[],
  ] = [
    buckets[0].map((item) => styleItem(item, 0)),
    buckets[1].map((item) => styleItem(item, 1)),
    buckets[2].map((item) => styleItem(item, 2)),
  ];

  const mobileStream = interleaved.map((item, idx) =>
    styleItem(item, idx === 0 ? 0 : 1),
  );

  return { desktopColumns, mobileStream };
}

function ReviewAvatar({
  src,
  name,
  initials,
  sizes,
  className,
}: Readonly<{
  src?: string;
  name: string;
  initials: string;
  sizes: string;
  className: string;
}>) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={className}>
      {src && !failed ? (
        <Image
          src={src}
          alt={name}
          fill
          sizes={sizes}
          className="object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <span aria-hidden="true">{initials}</span>
      )}
    </div>
  );
}

function FeedbackCard({
  card,
  isClone = false,
}: Readonly<{
  card: StyledFeedbackCard;
  isClone?: boolean;
}>) {
  const { item, variant } = card;
  const isCompact = variant === "compact";
  const isHero = variant === "hero";
  const isProductHunt = item.platform === "product-hunt";
  const initials = item.name.slice(0, 2).toUpperCase();

  return (
    <figure
      className={`group/card relative flex flex-col justify-between overflow-hidden rounded-2xl ${
        isCompact ? "p-5" : "p-6 sm:p-7"
      } ${CARD_SURFACE_CLASS}`}
    >
      {item.href ? (
        <Link
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={isClone ? -1 : undefined}
          aria-label={`Read ${item.name}'s note`}
          className="absolute inset-0 z-20 rounded-2xl focus-visible:ring-2 focus-visible:ring-[#3982FE]/40 focus-visible:outline-none focus-visible:ring-inset"
        />
      ) : null}

      {isCompact ? (
        <>
          <figcaption className="pointer-events-none relative z-10 flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <ReviewAvatar
                src={item.avatar}
                name={item.name}
                initials={initials}
                sizes="28px"
                className="relative flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white text-[10px] font-medium text-stone-700 ring-1 ring-stone-950/[0.08]"
              />

              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="truncate font-sans text-[12.5px] leading-tight font-medium tracking-tight text-stone-900">
                    {item.name}
                  </p>
                  {isProductHunt ? (
                    <PlatformMark platform="product-hunt" />
                  ) : null}
                </div>
                {item.subtitle ? (
                  <p className="mt-0.5 truncate font-sans text-[11px] leading-tight font-normal text-stone-400">
                    {item.subtitle}
                  </p>
                ) : null}
              </div>
            </div>

            {isProductHunt ? (
              <DuotoneQuoteIcon className="h-5 w-5 shrink-0 text-stone-700" />
            ) : (
              <PlatformMark platform="twitter" />
            )}
          </figcaption>

          <blockquote className="pointer-events-none relative z-10 mt-3.5 font-sans text-[14px] leading-[1.52] font-normal tracking-[-0.008em] text-stone-700 transition-colors duration-200 group-hover/card:text-stone-950">
            {item.quote}
          </blockquote>
        </>
      ) : (
        <>
          <div className="pointer-events-none relative z-10 flex items-center justify-between gap-3">
            {isProductHunt ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-normal tracking-tight text-stone-400">
                <PlatformMark platform="product-hunt" />
                <span>Product Hunt</span>
              </span>
            ) : item.platform === "email" ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-normal tracking-tight text-stone-400">
                <PlatformMark platform="email" />
                <span>Email</span>
              </span>
            ) : (
              <PlatformMark platform="twitter" />
            )}

            {isProductHunt ? (
              <DuotoneQuoteIcon className="h-6 w-6 shrink-0 text-stone-800 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/card:scale-105" />
            ) : null}
          </div>

          <blockquote
            className={`pointer-events-none relative z-10 mt-5 flex-1 font-sans tracking-[-0.012em] ${
              isHero
                ? "text-[17.5px] leading-[1.5] font-light text-stone-800 sm:text-[19.5px]"
                : "text-[14.5px] leading-[1.6] font-normal text-stone-700"
            }`}
          >
            &ldquo;{item.quote}&rdquo;
          </blockquote>

          <figcaption className="pointer-events-none relative z-10 mt-6 flex items-center gap-3">
            <ReviewAvatar
              src={item.avatar}
              name={item.name}
              initials={initials}
              sizes="36px"
              className="relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white text-xs font-medium text-stone-700 ring-1 ring-stone-950/[0.08]"
            />

            <div className="min-w-0">
              <p className="truncate font-sans text-[13.5px] leading-tight font-medium tracking-tight text-stone-900">
                {item.name}
              </p>
              {item.subtitle ? (
                <p className="mt-0.5 truncate font-sans text-xs leading-tight font-normal text-stone-500">
                  {item.subtitle}
                </p>
              ) : null}
            </div>
          </figcaption>
        </>
      )}
    </figure>
  );
}

interface VerticalDriftColumnProps {
  cards: readonly StyledFeedbackCard[];
  /** Pixels per second drifting smoothly top-to-bottom */
  speedPxPerSec: number;
  /** 0–1 initial vertical offset so neighboring columns never share horizontal seams */
  initialPhase: number;
  prefersReducedMotion: boolean;
  className?: string;
}

/**
 * Smooth top-to-bottom infinite vertical scroll track with gentle velocity easing
 * on hover/focus and horizontal padding so card shadows never get clipped.
 */
function VerticalDriftColumn({
  cards,
  speedPxPerSec,
  initialPhase,
  prefersReducedMotion,
  className = "",
}: VerticalDriftColumnProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const firstGroupRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);

  const loopCards = useMemo(() => {
    if (cards.length === 0) return [];
    const repeatCount = Math.max(1, Math.ceil(4 / cards.length));
    const expanded: StyledFeedbackCard[] = [];
    for (let r = 0; r < repeatCount; r += 1) {
      for (const card of cards) {
        expanded.push(card);
      }
    }
    return expanded;
  }, [cards]);

  useEffect(() => {
    const track = trackRef.current;
    const firstGroup = firstGroupRef.current;
    if (
      !track ||
      !firstGroup ||
      prefersReducedMotion ||
      loopCards.length === 0
    ) {
      if (track) track.style.transform = "";
      return;
    }

    let halfHeight = firstGroup.getBoundingClientRect().height;
    let offset = halfHeight > 0 ? -halfHeight * (1 - initialPhase) : 0;
    let currentSpeed = speedPxPerSec;
    let lastTime = performance.now();
    let rafId = 0;

    const ro = new ResizeObserver(() => {
      const nextHeight = firstGroup.getBoundingClientRect().height;
      if (nextHeight > 0) {
        halfHeight = nextHeight;
        offset = ((offset % halfHeight) - halfHeight) % halfHeight;
      }
    });
    ro.observe(firstGroup);

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const targetSpeed =
        pausedRef.current || document.hidden ? 0 : speedPxPerSec;

      const damping = 1 - Math.exp(-7 * dt);
      currentSpeed += (targetSpeed - currentSpeed) * damping;

      if (halfHeight > 0 && currentSpeed > 0.05) {
        offset += currentSpeed * dt;
        while (offset >= 0) {
          offset -= halfHeight;
        }
        track.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    if (halfHeight > 0) {
      track.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
    }
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [initialPhase, loopCards.length, prefersReducedMotion, speedPxPerSec]);

  if (prefersReducedMotion) {
    return (
      <div className={`flex flex-col gap-4 px-2 ${className}`.trim()}>
        {cards.map((card, idx) => (
          <FeedbackCard key={`${card.item.id}-${idx}`} card={card} />
        ))}
      </div>
    );
  }

  return (
    <div
      onMouseEnter={() => {
        pausedRef.current = true;
      }}
      onMouseLeave={() => {
        pausedRef.current = false;
      }}
      onFocusCapture={() => {
        pausedRef.current = true;
      }}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          pausedRef.current = false;
        }
      }}
      className={`h-full overflow-hidden px-2 ${className}`.trim()}
    >
      <div ref={trackRef} className="flex flex-col will-change-transform">
        <div ref={firstGroupRef} className="flex flex-col gap-4 pb-4">
          {loopCards.map((card, idx) => (
            <FeedbackCard key={`a-${card.item.id}-${idx}`} card={card} />
          ))}
        </div>

        <div aria-hidden="true" className="flex flex-col gap-4 pb-4">
          {loopCards.map((card, idx) => (
            <FeedbackCard
              key={`b-${card.item.id}-${idx}`}
              card={card}
              isClone
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export function HomeTestimonials({
  reviews = HOME_REVIEWS,
  extraFeedback = DEFAULT_EXTRA_FEEDBACK,
  showHeader = true,
  className = "",
}: HomeTestimonialsProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());

  const { desktopColumns, mobileStream } = useMemo(
    () => buildUnevenColumns(reviews, extraFeedback),
    [reviews, extraFeedback],
  );

  return (
    <section
      aria-labelledby={showHeader ? "community-feedback-heading" : undefined}
      className={`mx-auto mt-24 w-full max-w-7xl px-4 sm:mt-32 sm:px-6 ${className}`.trim()}
    >
      {showHeader ? (
        <div>
          <h2
            id="community-feedback-heading"
            className="text-center text-3xl leading-[1.2] font-light tracking-tighter text-stone-900 sm:text-4xl"
          >
            Loved by designers,
            <span className="block">
              engineers and{" "}
              <span className="bg-linear-to-r from-[#3982FE] to-[#0026ff] bg-clip-text font-serif font-normal tracking-normal text-transparent">
                founders.
              </span>
            </span>
          </h2>

          <p className="mt-3 text-center text-[15px] leading-relaxed font-normal tracking-tight text-stone-500">
            Feedback from people using these components in production across
            startups, portfolios, and side projects.
          </p>
        </div>
      ) : null}

      {/* Softly masked top-to-bottom scrolling stage (-mx-2 compensates for column shadow room) */}
      <div
        className={
          prefersReducedMotion
            ? "-mx-2 mt-9"
            : "relative -mx-2 mt-9 h-[520px] overflow-hidden sm:h-[600px]"
        }
        style={
          prefersReducedMotion
            ? undefined
            : {
                maskImage: VERTICAL_FADE_MASK,
                WebkitMaskImage: VERTICAL_FADE_MASK,
              }
        }
      >
        {/* Mobile & tablet: single full stream */}
        <div className="h-full lg:hidden">
          <VerticalDriftColumn
            cards={mobileStream}
            speedPxPerSec={16}
            initialPhase={0.1}
            prefersReducedMotion={prefersReducedMotion}
          />
        </div>

        {/* Desktop: 3 uneven bento columns (5 / 4 / 3) with 16px visual gutters (8px + 8px padding) */}
        <div className="hidden h-full lg:grid lg:grid-cols-12">
          <VerticalDriftColumn
            cards={desktopColumns[0]}
            speedPxPerSec={15}
            initialPhase={0.08}
            prefersReducedMotion={prefersReducedMotion}
            className="lg:col-span-5"
          />
          <VerticalDriftColumn
            cards={desktopColumns[1]}
            speedPxPerSec={11}
            initialPhase={0.42}
            prefersReducedMotion={prefersReducedMotion}
            className="lg:col-span-4"
          />
          <VerticalDriftColumn
            cards={desktopColumns[2]}
            speedPxPerSec={19}
            initialPhase={0.74}
            prefersReducedMotion={prefersReducedMotion}
            className="lg:col-span-3"
          />
        </div>
      </div>
    </section>
  );
}
