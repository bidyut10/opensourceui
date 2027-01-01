"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from "react";
import { motion, useReducedMotion } from "motion/react";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export type LiquidNavbarTheme = "light" | "dark";

export interface LiquidNavLink {
  /** Optional stable identifier (falls back to label + index) */
  id?: string;
  /** Link text */
  label: string;
  /** Target URL */
  href: string;
}

export interface LiquidBottomNavbarProps {
  /** Custom logo / brand mark rendered on the left of the bottom bar */
  logo?: ReactNode;
  /** Navigation links shown when the navbar expands */
  links?: readonly LiquidNavLink[];
  /** Currently active route path */
  activeHref?: string;
  /** Adapts frosted glass surface and dual-tone icons for light or dark backdrops */
  theme?: LiquidNavbarTheme;
  /** Called when a link is clicked */
  onNavigate?: (link: LiquidNavLink) => void;
  /** Fixes the navbar to the bottom of the viewport (set false for embedded previews) */
  fixed?: boolean;
  /** Optional wrapper classes */
  className?: string;
}

/**
 * Exact concentric Apple-style geometry (every margin, curve, and axis is derived):
 * - Uniform outer margin on all 4 sides: PAD = 14px
 * - Toggle control & right arrow slot: CONTROL_SIZE = 44px -> INNER_RADIUS = 22px
 * - Outer radius: OUTER_RADIUS = INNER_RADIUS + PAD = 36px
 * - Collapsed bar height: BAR_HEIGHT = CONTROL_SIZE + PAD * 2 = 72px (= OUTER_RADIUS * 2 -> exact pill)
 * - Left text axis: PAD (14) + CONTENT_INSET_X (16) = 30px from outer left edge
 * - Right icon axis: PAD (14) + CONTROL_SIZE / 2 (22) = 36px from outer right edge
 * - Generous breathing room between the last link ("Settings") and the bottom bar: SECTION_GAP = 24px
 */
const PAD = 14;
const CONTROL_SIZE = 44;
const INNER_RADIUS = CONTROL_SIZE / 2; // 22px
const OUTER_RADIUS = INNER_RADIUS + PAD; // 36px
const BAR_HEIGHT = CONTROL_SIZE + PAD * 2; // 72px

const ITEM_GAP = 4;
const SECTION_GAP = 24;
const CONTENT_INSET_X = 16;

// Apple Dynamic-Island-inspired fluid spring physics:
// Open -> blooms wider slightly ahead of rising upward with a silky, velvety elastic settle
// Close -> glides downward first, then pulls smoothly inward into the compact pill
const OPEN_WIDTH_SPRING = {
  type: "spring" as const,
  stiffness: 260,
  damping: 23,
  mass: 0.82,
};

const OPEN_HEIGHT_SPRING = {
  type: "spring" as const,
  stiffness: 225,
  damping: 21,
  mass: 0.9,
  delay: 0.025,
};

const CLOSE_HEIGHT_SPRING = {
  type: "spring" as const,
  stiffness: 320,
  damping: 28,
  mass: 0.78,
};

const CLOSE_WIDTH_SPRING = {
  type: "spring" as const,
  stiffness: 265,
  damping: 26,
  mass: 0.84,
  delay: 0.032,
};

const LIFT_SPRING = {
  type: "spring" as const,
  stiffness: 300,
  damping: 24,
  mass: 0.75,
};

const HOVER_PILL_SPRING = {
  type: "spring" as const,
  stiffness: 400,
  damping: 32,
  mass: 0.56,
};

const ICON_SPRING = {
  type: "spring" as const,
  stiffness: 360,
  damping: 24,
  mass: 0.65,
};

export const DEFAULT_NAV_LINKS: readonly LiquidNavLink[] = [
  { id: "home", label: "Home", href: "/" },
  { id: "about", label: "About", href: "/about" },
  { id: "components", label: "Components", href: "/components" },
  { id: "templates", label: "Templates", href: "/templates" },
  { id: "settings", label: "Settings", href: "/settings" },
];

export function LiquidBottomNavbar({
  logo,
  links = DEFAULT_NAV_LINKS,
  activeHref = "/",
  theme = "light",
  onNavigate,
  fixed = true,
  className = "",
}: LiquidBottomNavbarProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const hoverPillId = useId();

  const shellRef = useRef<HTMLDivElement | null>(null);
  const glareRef = useRef<HTMLSpanElement | null>(null);
  const logoMeasureRef = useRef<HTMLDivElement | null>(null);
  const linkLabelRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const [isOpen, setIsOpen] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [viewportWidth, setViewportWidth] = useState(1024);
  const [measuredWidths, setMeasuredWidths] = useState({
    logo: 96,
    longestLink: 210,
  });

  const normalizedLinks = useMemo(
    () =>
      links.map((link, idx) => ({
        ...link,
        id:
          link.id ?? `${link.label.toLowerCase().replace(/\s+/g, "-")}-${idx}`,
      })),
    [links],
  );

  // Measure viewport, logo width, and widest link label for balanced proportions
  useIsomorphicLayoutEffect(() => {
    const measure = () => {
      setViewportWidth(window.innerWidth);
      const logoW = logoMeasureRef.current
        ? Math.ceil(logoMeasureRef.current.scrollWidth)
        : 96;

      let maxLabelW = 0;
      for (let i = 0; i < linkLabelRefs.current.length; i++) {
        const node = linkLabelRefs.current[i];
        if (node) {
          const w = Math.ceil(node.scrollWidth);
          if (w > maxLabelW) maxLabelW = w;
        }
      }

      setMeasuredWidths((prev) => {
        const nextLogo = Math.max(48, logoW);
        const nextLink = Math.max(140, maxLabelW);
        if (prev.logo === nextLogo && prev.longestLink === nextLink) {
          return prev;
        }
        return { logo: nextLogo, longestLink: nextLink };
      });
    };

    measure();
    window.addEventListener("resize", measure, { passive: true });
    return () => window.removeEventListener("resize", measure);
  }, [normalizedLinks, logo]);

  const isCompactViewport = viewportWidth < 440;
  const itemHeight = isCompactViewport ? 52 : 58;
  const maxStageWidth = Math.max(264, viewportWidth - 24);

  // Balanced compact pill width
  const idealCollapsed =
    PAD * 2 + CONTENT_INSET_X + measuredWidths.logo + 52 + CONTROL_SIZE;
  const collapsedWidth = Math.min(
    Math.max(272, idealCollapsed),
    Math.min(332, maxStageWidth),
  );

  // Generous expanded vessel width so large links breathe evenly
  const idealExpanded =
    PAD * 2 + CONTENT_INSET_X + measuredWidths.longestLink + 78 + CONTROL_SIZE;
  const expandedWidth = Math.min(
    Math.max(436, collapsedWidth + 112, idealExpanded),
    Math.min(508, maxStageWidth),
  );

  // Exact deterministic expanded height with generous 24px gap below the last item
  const linkCount = normalizedLinks.length;
  const linksStackHeight =
    linkCount > 0 ? linkCount * itemHeight + (linkCount - 1) * ITEM_GAP : 0;
  const expandedHeight =
    linkCount > 0
      ? PAD + linksStackHeight + SECTION_GAP + CONTROL_SIZE + PAD
      : BAR_HEIGHT;

  const totalHeight = isOpen ? expandedHeight : BAR_HEIGHT;
  const drawerBottomOffset = PAD + CONTROL_SIZE + SECTION_GAP;
  const innerExpandedWidth = expandedWidth - PAD * 2;

  const closeDock = useCallback(() => {
    setIsOpen(false);
    setHoveredId(null);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") closeDock();
    };
    const onPointerDown = (e: globalThis.PointerEvent) => {
      const shell = shellRef.current;
      if (shell && !shell.contains(e.target as Node)) closeDock();
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [closeDock, isOpen]);

  // Zero-re-render pointer-tracking Apple Liquid Glass specular highlight
  const handleShellPointerMove = useCallback(
    (e: PointerEvent<HTMLElement>) => {
      if (reducedMotion || e.pointerType === "touch") return;
      const shell = shellRef.current;
      const glare = glareRef.current;
      if (!shell || !glare) return;
      const rect = shell.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      glare.style.opacity = "1";
      glare.style.background =
        theme === "dark"
          ? `radial-gradient(240px circle at ${x}px ${y}px, rgba(255,255,255,0.10), transparent 72%)`
          : `radial-gradient(240px circle at ${x}px ${y}px, rgba(255,255,255,0.52), transparent 72%)`;
    },
    [reducedMotion, theme],
  );

  const handleShellPointerLeave = useCallback(() => {
    if (glareRef.current) {
      glareRef.current.style.opacity = "0";
    }
  }, []);

  const isDark = theme === "dark";

  const widthTransition = reducedMotion
    ? { duration: 0.14 }
    : isOpen
      ? OPEN_WIDTH_SPRING
      : CLOSE_WIDTH_SPRING;

  const heightTransition = reducedMotion
    ? { duration: 0.14 }
    : isOpen
      ? OPEN_HEIGHT_SPRING
      : CLOSE_HEIGHT_SPRING;

  // Borderless Apple Liquid Glass surface — depth comes purely from blur, saturation, light dome, and ambient shadow
  const glassSurfaceClass = isDark
    ? "bg-zinc-950/[0.54] text-zinc-50 backdrop-blur-3xl backdrop-saturate-[190%] shadow-[0_32px_76px_-16px_rgba(0,0,0,0.74),0_12px_32px_-8px_rgba(0,0,0,0.44)]"
    : "bg-white/[0.64] text-zinc-950 backdrop-blur-3xl backdrop-saturate-[205%] shadow-[0_30px_70px_-16px_rgba(15,15,20,0.22),0_10px_26px_-6px_rgba(15,15,20,0.09)]";

  return (
    <div
      className={`${
        fixed
          ? "pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center px-3 sm:bottom-7"
          : "pointer-events-none relative flex w-full justify-center"
      } ${className}`.trim()}
    >
      <motion.nav
        ref={shellRef}
        aria-label="Bottom navigation"
        onPointerMove={handleShellPointerMove}
        onPointerLeave={handleShellPointerLeave}
        initial={false}
        animate={{
          width: isOpen ? expandedWidth : collapsedWidth,
          height: totalHeight,
          y: isOpen && !reducedMotion ? -2 : 0,
        }}
        transition={{
          width: widthTransition,
          height: heightTransition,
          y: reducedMotion ? { duration: 0.1 } : LIFT_SPRING,
        }}
        style={{ borderRadius: OUTER_RADIUS }}
        className={`pointer-events-auto relative origin-bottom overflow-hidden font-sans antialiased select-none ${glassSurfaceClass}`}
      >
        {/* Ambient upper glass dome refraction (zero hard borders) */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
          style={{
            background: isDark
              ? "linear-gradient(180deg, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.015) 36%, rgba(255,255,255,0) 100%)"
              : "linear-gradient(180deg, rgba(255,255,255,0.50) 0%, rgba(255,255,255,0.12) 38%, rgba(255,255,255,0) 100%)",
          }}
        />

        {/* Pointer-tracking liquid specular sheen */}
        <span
          ref={glareRef}
          aria-hidden="true"
          style={{ opacity: 0 }}
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
        />

        {/* Expanding links stack — fixed width prevents any text wrap or jitter while morphing */}
        <div
          aria-hidden={!isOpen}
          style={{
            bottom: drawerBottomOffset,
            width: innerExpandedWidth,
          }}
          className={`absolute left-1/2 -translate-x-1/2 ${
            isOpen ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <motion.div
            onPointerLeave={() => setHoveredId(null)}
            initial={false}
            animate={{
              opacity: isOpen ? 1 : 0,
              y: isOpen ? 0 : 16,
              scale: isOpen ? 1 : 0.97,
            }}
            transition={
              reducedMotion
                ? { duration: 0.1 }
                : isOpen
                  ? {
                      type: "spring",
                      stiffness: 260,
                      damping: 25,
                      mass: 0.78,
                      delay: 0.035,
                    }
                  : {
                      duration: 0.1,
                      delay: 0,
                      ease: "easeOut",
                    }
            }
            style={{ gap: ITEM_GAP }}
            className="flex w-full origin-bottom flex-col"
          >
            {normalizedLinks.map((link, idx) => {
              const isCurrent = activeHref === link.href;
              const isHovered = hoveredId === link.id;
              const isDimmed = hoveredId !== null && hoveredId !== link.id;
              const reverseIdx = linkCount - 1 - idx;

              return (
                <motion.a
                  key={link.id}
                  href={link.href}
                  tabIndex={isOpen ? 0 : -1}
                  onPointerEnter={() => setHoveredId(link.id)}
                  onFocus={() => setHoveredId(link.id)}
                  onClick={(e) => {
                    if (onNavigate) {
                      e.preventDefault();
                      onNavigate(link);
                    }
                    closeDock();
                  }}
                  initial={false}
                  animate={{
                    opacity: isOpen ? (isDimmed ? 0.34 : 1) : 0,
                    y: isOpen ? 0 : 12,
                  }}
                  transition={
                    reducedMotion
                      ? { duration: 0.08 }
                      : isOpen
                        ? {
                            type: "spring",
                            stiffness: 280,
                            damping: 26,
                            mass: 0.72,
                            delay:
                              hoveredId === null
                                ? 0.03 + reverseIdx * 0.028
                                : 0,
                          }
                        : {
                            duration: 0.08,
                            delay: 0,
                            ease: "easeOut",
                          }
                  }
                  style={{
                    height: itemHeight,
                    borderRadius: INNER_RADIUS,
                    paddingLeft: CONTENT_INSET_X,
                  }}
                  className={`relative flex w-full items-center justify-between font-sans text-[25px] tracking-[-0.028em] outline-none sm:text-[28px] ${
                    isDark ? "text-zinc-50" : "text-zinc-950"
                  }`}
                >
                  {/* Fluid sliding borderless hover capsule (concentric 22px radius) */}
                  {isHovered ? (
                    <motion.span
                      layoutId={hoverPillId}
                      transition={
                        reducedMotion ? { duration: 0.08 } : HOVER_PILL_SPRING
                      }
                      aria-hidden="true"
                      style={{ borderRadius: INNER_RADIUS }}
                      className={`pointer-events-none absolute inset-0 ${
                        isDark ? "bg-white/[0.10]" : "bg-zinc-950/[0.055]"
                      }`}
                    />
                  ) : null}

                  <span
                    ref={(el) => {
                      linkLabelRefs.current[idx] = el;
                    }}
                    className={`relative z-10 min-w-0 truncate py-1.5 leading-[1.34] whitespace-nowrap transition-transform duration-200 ${
                      isCurrent ? "font-normal" : "font-light"
                    } ${isHovered ? "translate-x-1" : "translate-x-0"}`}
                  >
                    {link.label}
                  </span>

                  {/* Right icon slot matches CONTROL_SIZE (44px) so arrows center directly above the toggle */}
                  <span
                    style={{ width: CONTROL_SIZE, height: CONTROL_SIZE }}
                    className="relative z-10 flex shrink-0 items-center justify-center"
                  >
                    {isCurrent ? (
                      <DualToneActiveDot isDark={isDark} />
                    ) : (
                      <DualToneArrowIcon
                        isDark={isDark}
                        className={`size-[20px] transition-all duration-200 ${
                          isHovered
                            ? "translate-x-0 translate-y-0 opacity-100"
                            : "-translate-x-1 translate-y-0.5 opacity-0"
                        }`}
                      />
                    )}
                  </span>
                </motion.a>
              );
            })}
          </motion.div>
        </div>

        {/* Anchored bottom bar: inset symmetrically by PAD (14px) on left, right, and bottom */}
        <div
          style={{
            left: PAD,
            right: PAD,
            bottom: PAD,
            height: CONTROL_SIZE,
          }}
          className="absolute flex items-center justify-between gap-3"
        >
          {/* Left logo aligned on the exact same 30px axis as links above */}
          <div
            ref={logoMeasureRef}
            style={{ paddingLeft: CONTENT_INSET_X }}
            className="flex min-w-0 items-center font-sans"
          >
            {logo}
          </div>

          {/* Right concentric circular button (44×44, 22px radius -> 22 + 14 = 36px outer radius) */}
          <motion.button
            type="button"
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
            whileHover={reducedMotion ? undefined : { scale: 1.04 }}
            whileTap={reducedMotion ? undefined : { scale: 0.9 }}
            onClick={() => setIsOpen((prev) => !prev)}
            style={{
              width: CONTROL_SIZE,
              height: CONTROL_SIZE,
              borderRadius: INNER_RADIUS,
            }}
            className={`relative flex shrink-0 cursor-pointer items-center justify-center transition-colors duration-200 outline-none ${
              isDark
                ? "hover:bg-white/[0.10] focus-visible:bg-white/[0.12]"
                : "hover:bg-zinc-950/[0.06] focus-visible:bg-zinc-950/[0.08]"
            }`}
          >
            <FluidDualToneToggleIcon
              isOpen={isOpen}
              isDark={isDark}
              reducedMotion={reducedMotion}
            />
          </motion.button>
        </div>
      </motion.nav>
    </div>
  );
}

/**
 * Razor-sharp vector dual-tone liquid toggle icon (zero blur artifacts):
 * Four generously scaled rounded tiles converge smoothly through a central
 * liquid meniscus node and stretch into a crisp, balanced dual-tone ×.
 */
function FluidDualToneToggleIcon({
  isOpen,
  isDark,
  reducedMotion,
}: Readonly<{
  isOpen: boolean;
  isDark: boolean;
  reducedMotion: boolean;
}>) {
  const transition = reducedMotion ? { duration: 0.1 } : ICON_SPRING;

  const primary = isDark ? "#FAFAFA" : "#18181B";
  const secondary = isDark
    ? "rgba(250, 250, 250, 0.44)"
    : "rgba(24, 24, 27, 0.38)";

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      shapeRendering="geometricPrecision"
      aria-hidden="true"
      className="size-[22px]"
    >
      <g transform="translate(12 12)">
        {/* Top-left primary tile -> primary 45deg blade */}
        <motion.rect
          fill={primary}
          initial={false}
          animate={{
            x: isOpen ? -8.5 : -7.6,
            y: isOpen ? -1.2 : -7.6,
            width: isOpen ? 17 : 6.2,
            height: isOpen ? 2.4 : 6.2,
            rx: isOpen ? 1.2 : 2.1,
            rotate: isOpen ? 45 : 0,
          }}
          transition={transition}
        />

        {/* Bottom-right tile -> dual-tone -45deg blade */}
        <motion.rect
          initial={false}
          animate={{
            x: isOpen ? -8.5 : 1.4,
            y: isOpen ? -1.2 : 1.4,
            width: isOpen ? 17 : 6.2,
            height: isOpen ? 2.4 : 6.2,
            rx: isOpen ? 1.2 : 2.1,
            rotate: isOpen ? -45 : 0,
            fill: isOpen ? secondary : primary,
          }}
          transition={transition}
        />

        {/* Top-right dual-tone tile -> flows into the center crossing */}
        <motion.rect
          fill={secondary}
          initial={false}
          animate={{
            x: isOpen ? -1.2 : 1.4,
            y: isOpen ? -1.2 : -7.6,
            width: isOpen ? 2.4 : 6.2,
            height: isOpen ? 2.4 : 6.2,
            rx: isOpen ? 1.2 : 2.1,
            rotate: isOpen ? 45 : 0,
            scale: isOpen ? 0.45 : 1,
            opacity: isOpen ? 0 : 1,
          }}
          transition={transition}
        />

        {/* Bottom-left dual-tone tile -> flows into the center crossing */}
        <motion.rect
          fill={secondary}
          initial={false}
          animate={{
            x: isOpen ? -1.2 : -7.6,
            y: isOpen ? -1.2 : 1.4,
            width: isOpen ? 2.4 : 6.2,
            height: isOpen ? 2.4 : 6.2,
            rx: isOpen ? 1.2 : 2.1,
            rotate: isOpen ? -45 : 0,
            scale: isOpen ? 0.45 : 1,
            opacity: isOpen ? 0 : 1,
          }}
          transition={transition}
        />
      </g>
    </svg>
  );
}

/** Dual-tone hover arrow aligned on the right 44px column */
function DualToneArrowIcon({
  isDark,
  className = "",
}: Readonly<{
  isDark: boolean;
  className?: string;
}>) {
  const primary = isDark ? "#FAFAFA" : "#18181B";
  const secondary = isDark
    ? "rgba(250, 250, 250, 0.46)"
    : "rgba(24, 24, 27, 0.40)";

  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M5.75 14.25L13.5 6.5"
        stroke={secondary}
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M7.5 6H14V12.5"
        stroke={primary}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Dual-tone active route dot */
function DualToneActiveDot({ isDark }: Readonly<{ isDark: boolean }>) {
  return (
    <svg
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
      className={`size-3.5 ${isDark ? "text-zinc-100" : "text-zinc-950"}`}
    >
      <circle cx="7" cy="7" r="5.5" fill="currentColor" fillOpacity="0.18" />
      <circle cx="7" cy="7" r="2.5" fill="currentColor" />
    </svg>
  );
}
