"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";

export interface ExpandingImageItem {
  /** Optional stable identifier (falls back to src + index) */
  id?: string;
  /** Local /public path (e.g. "/gallery/1.webp") or remote image URL */
  src: string;
  alt: string;
  /** Optional focal point inside the frame (defaults to "center") */
  objectPosition?: string;
  /** Optional quiet caption revealed only on the expanded card */
  title?: string;
  /** Optional secondary label aligned right of the title */
  meta?: string;
  /** Optional Next.js blur placeholder data URL */
  blurDataURL?: string;
}

/** Requires at least one image while supporting any number of additional images */
export type ExpandingImageList = readonly [
  ExpandingImageItem,
  ...ExpandingImageItem[],
];

export interface ExpandingImageAccordionProps {
  /** Pass 1 or more images (3 matches the classic strip-to-card proportions) */
  items: ExpandingImageList;
  /** Index expanded initially (defaults to 0) */
  defaultActiveIndex?: number;
  /**
   * Optional flex weight of the active panel vs 1 for each collapsed strip.
   * When omitted, scales automatically with the image count so the expanded
   * panel always stays well-proportioned whether you pass 2 or 10 images.
   */
  expandedRatio?: number;
  /** Expand on pointer hover (desktop) or strictly on click/tap */
  trigger?: "hover" | "click";
  /** Pass true if using external URLs not configured in next.config images */
  unoptimized?: boolean;
  /** Fired whenever a new image becomes active */
  onActiveChange?: (index: number) => void;
  /** Fired when clicking an already-expanded card (or the sole card when count === 1) */
  onActiveClick?: (item: ExpandingImageItem, index: number) => void;
  /** Extra classes for custom width/height sizing */
  className?: string;
}

/**
 * Critically damped spring (ζ ≈ 1.04): zero overshoot, continuous velocity on
 * rapid mouse sweeps, and mathematically invariant total flex weight on every
 * frame so outer container edges never jitter by even a subpixel.
 */
const PANEL_SPRING = {
  type: "spring" as const,
  stiffness: 165,
  damping: 26,
  mass: 0.95,
};

/** Slightly softer follow-through spring so the artwork settles gracefully into frame */
const IMAGE_SPRING = {
  type: "spring" as const,
  stiffness: 130,
  damping: 24,
  mass: 1,
};

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

function getAutoExpandedRatio(count: number): number {
  if (count <= 1) return 1;
  if (count === 2) return 3.6;
  if (count === 3) return 4.6;
  if (count === 4) return 5.2;
  if (count === 5) return 5.8;
  // Keeps the active image above ~54% width even with 6–12+ items
  return Number(((count - 1) * 1.2).toFixed(2));
}

export function ExpandingImageAccordion({
  items,
  defaultActiveIndex = 0,
  expandedRatio,
  trigger = "hover",
  unoptimized = false,
  onActiveChange,
  onActiveClick,
  className = "",
}: ExpandingImageAccordionProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [loadedMap, setLoadedMap] = useState<Record<string, boolean>>({});

  const count = items?.length ?? 0;
  const safeDefault =
    count > 0 ? Math.max(0, Math.min(defaultActiveIndex, count - 1)) : 0;

  const [activeIndex, setActiveIndex] = useState(safeDefault);

  if (count === 0) return null;

  const currentActive = Math.max(0, Math.min(activeIndex, count - 1));
  const isSingle = count === 1;

  const activeWeight =
    expandedRatio !== undefined
      ? Math.max(1.2, expandedRatio)
      : getAutoExpandedRatio(count);

  const totalWeight = activeWeight + (count - 1);
  const activeShare = (activeWeight / totalWeight).toFixed(5);

  // Exact expanded panel width after subtracting responsive gaps so images never stretch or snap
  const expandedFrameWidth = isSingle
    ? "100%"
    : `calc((100cqw - (${count - 1} * var(--accordion-gap))) * ${activeShare})`;

  const selectIndex = (nextIndex: number) => {
    if (nextIndex === currentActive) return;
    setActiveIndex(nextIndex);
    onActiveChange?.(nextIndex);
  };

  const focusAndSelect = (nextIndex: number) => {
    selectIndex(nextIndex);
    buttonRefs.current[nextIndex]?.focus();
  };

  const handleKeyDown = (
    e: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (isSingle) return;

    if (e.key === "ArrowRight") {
      e.preventDefault();
      focusAndSelect((index + 1) % count);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      focusAndSelect((index - 1 + count) % count);
    } else if (e.key === "Home") {
      e.preventDefault();
      focusAndSelect(0);
    } else if (e.key === "End") {
      e.preventDefault();
      focusAndSelect(count - 1);
    }
  };

  const markLoaded = (key: string) => {
    setLoadedMap((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
  };

  // Prevents collapsed strips from becoming too skinny when 6+ images are viewed on narrow screens
  const minTrackWidthPx = count > 5 ? (count - 1) * 52 + 260 : undefined;

  return (
    <div
      role="region"
      aria-label="Expanding image gallery"
      className={`w-full max-w-[660px] ${
        minTrackWidthPx
          ? "[scrollbar-width:none] overflow-x-auto [&::-webkit-scrollbar]:hidden"
          : ""
      } ${className}`.trim()}
    >
      <div
        style={{
          containerType: "inline-size",
          minWidth: minTrackWidthPx ? `${minTrackWidthPx}px` : undefined,
        }}
        className="flex h-[340px] w-full items-stretch gap-(--accordion-gap) select-none [--accordion-gap:6px] sm:h-[440px] sm:[--accordion-gap:8px]"
      >
        {items.map((item, index) => {
          const itemKey = `${item.id ?? item.src}-${index}`;
          const isActive = isSingle || index === currentActive;
          const isLoaded = Boolean(loadedMap[itemKey]);

          return (
            <motion.button
              key={itemKey}
              ref={(el) => {
                buttonRefs.current[index] = el;
              }}
              type="button"
              aria-expanded={isSingle ? undefined : isActive}
              aria-label={item.title ? `${item.title} — ${item.alt}` : item.alt}
              onPointerEnter={(e) => {
                if (
                  !isSingle &&
                  trigger === "hover" &&
                  e.pointerType !== "touch"
                ) {
                  selectIndex(index);
                }
              }}
              onClick={() => {
                if (isActive) {
                  onActiveClick?.(item, index);
                } else {
                  selectIndex(index);
                }
              }}
              onFocus={() => {
                if (!isSingle) selectIndex(index);
              }}
              onKeyDown={(e) => handleKeyDown(e, index)}
              initial={false}
              animate={{
                flexGrow: isActive ? activeWeight : 1,
              }}
              transition={
                prefersReducedMotion ? { duration: 0.14 } : PANEL_SPRING
              }
              style={{ flexBasis: 0 }}
              className="group relative min-w-0 cursor-pointer overflow-hidden rounded-[26px] bg-neutral-900 text-left [contain:layout_paint] outline-none focus-visible:ring-2 focus-visible:ring-[#3982FE] focus-visible:ring-offset-2 sm:rounded-[34px]"
            >
              {/* Aperture-locked image stage: stays centered at the exact expanded width */}
              <motion.div
                initial={false}
                animate={{
                  scale: prefersReducedMotion
                    ? 1
                    : isSingle
                      ? 1
                      : isActive
                        ? 1
                        : 1.06,
                }}
                whileHover={
                  isSingle && !prefersReducedMotion
                    ? { scale: 1.025 }
                    : undefined
                }
                transition={
                  prefersReducedMotion ? { duration: 0.14 } : IMAGE_SPRING
                }
                style={{ width: expandedFrameWidth }}
                className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 will-change-transform"
              >
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  draggable={false}
                  unoptimized={unoptimized}
                  priority={index === safeDefault}
                  placeholder={item.blurDataURL ? "blur" : "empty"}
                  blurDataURL={item.blurDataURL}
                  sizes="(max-width: 640px) 85vw, 520px"
                  onLoad={() => markLoaded(itemKey)}
                  style={{ objectPosition: item.objectPosition ?? "center" }}
                  className={`object-cover transition-opacity duration-500 ease-out ${
                    isLoaded ? "opacity-100" : "opacity-0"
                  }`}
                />
              </motion.div>

              {/* GPU-only depth veil on collapsed strips so the active panel reads clearly */}
              {!isSingle ? (
                <motion.div
                  aria-hidden="true"
                  initial={false}
                  animate={{ opacity: isActive ? 0 : 0.2 }}
                  transition={{
                    duration: prefersReducedMotion ? 0.12 : 0.42,
                    ease: EASE_OUT_EXPO,
                  }}
                  className="pointer-events-none absolute inset-0 bg-black will-change-[opacity]"
                />
              ) : null}

              {/* Quiet caption layer (only rendered when title or meta is provided) */}
              {item.title || item.meta ? (
                <motion.div
                  initial={false}
                  animate={{
                    opacity: isActive ? 1 : 0,
                    y: isActive || prefersReducedMotion ? 0 : 10,
                  }}
                  transition={{
                    duration: prefersReducedMotion
                      ? 0.12
                      : isActive
                        ? 0.36
                        : 0.16,
                    delay: !prefersReducedMotion && isActive ? 0.09 : 0,
                    ease: EASE_OUT_EXPO,
                  }}
                  style={{ width: expandedFrameWidth }}
                  className="pointer-events-none absolute inset-x-0 bottom-0 left-1/2 flex -translate-x-1/2 items-end justify-between gap-3 bg-linear-to-t from-black/60 via-black/22 to-transparent px-5 pt-14 pb-4"
                >
                  {item.title ? (
                    <span className="truncate font-sans text-[14px] font-medium tracking-[-0.01em] text-white">
                      {item.title}
                    </span>
                  ) : (
                    <span />
                  )}
                  {item.meta ? (
                    <span className="shrink-0 font-mono text-[11.5px] text-white/75 tabular-nums">
                      {item.meta}
                    </span>
                  ) : null}
                </motion.div>
              ) : null}

              {/* Hairline inset edge keeps bright and dark images crisp on any page surface */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-black/8 ring-inset dark:ring-white/10"
              />
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
