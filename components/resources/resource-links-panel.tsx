"use client";

import Image from "next/image";
import {
  forwardRef,
  useId,
  useMemo,
  useState,
  type ComponentPropsWithoutRef,
  type ComponentType,
  type SVGProps,
} from "react";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/cn";
import { ProductHunt } from "@/icons/brands/producthunt";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const HOVER_PILL_SPRING = {
  type: "spring" as const,
  stiffness: 460,
  damping: 36,
  mass: 0.72,
};

/* -------------------------------------------------------------------------- */
/* Inline Dual-Tone SVG Icons                                                 */
/* -------------------------------------------------------------------------- */

function VercelIcon({
  size = 16,
  className,
  ...props
}: SVGProps<SVGSVGElement> & { size?: number | string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
      {...props}
    >
      <path d="M10 3.25L17.5 16.25H2.5L10 3.25Z" fill="currentColor" />
      <path
        d="M10 3.25L17.5 16.25H10V3.25Z"
        fill="#FFFFFF"
        fillOpacity="0.18"
      />
    </svg>
  );
}

function SentryIcon({
  size = 16,
  className,
  ...props
}: SVGProps<SVGSVGElement> & { size?: number | string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
      {...props}
    >
      {/* Subtle dual-tone triangular backing */}
      <path
        d="M12 4.8L20 18.8H4L12 4.8Z"
        fill="currentColor"
        fillOpacity="0.12"
      />
      {/* Outer apex, right slope & primary arc */}
      <path
        d="M17.6 19.2H19.35Q20.7 19.2 20.02 18.03L12.67 5.3Q12 4.13 11.33 5.3L8.9 9.5A11.2 11.2 0 0 1 14.5 19.2"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Inner arc & bottom-left corner */}
      <path
        d="M6.6 13.48A6.6 6.6 0 0 1 9.9 19.2H4.65Q3.3 19.2 3.98 18.03L4.85 16.52"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DitherDuotoneIcon({
  size = 16,
  className,
  ...props
}: SVGProps<SVGSVGElement> & { size?: number | string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
      {...props}
    >
      <rect
        x="2"
        y="2"
        width="14"
        height="14"
        rx="3.5"
        fill="currentColor"
        fillOpacity="0.09"
      />
      <circle cx="5.75" cy="5.75" r="1.4" fill="currentColor" />
      <circle
        cx="9"
        cy="5.75"
        r="1.05"
        fill="currentColor"
        fillOpacity="0.62"
      />
      <circle
        cx="12.25"
        cy="5.75"
        r="0.75"
        fill="currentColor"
        fillOpacity="0.32"
      />
      <circle
        cx="5.75"
        cy="9"
        r="1.05"
        fill="currentColor"
        fillOpacity="0.62"
      />
      <circle cx="9" cy="9" r="1.4" fill="currentColor" />
      <circle
        cx="12.25"
        cy="9"
        r="1.05"
        fill="currentColor"
        fillOpacity="0.62"
      />
      <circle
        cx="5.75"
        cy="12.25"
        r="0.75"
        fill="currentColor"
        fillOpacity="0.32"
      />
      <circle
        cx="9"
        cy="12.25"
        r="1.05"
        fill="currentColor"
        fillOpacity="0.62"
      />
      <circle cx="12.25" cy="12.25" r="1.4" fill="currentColor" />
    </svg>
  );
}

function ArrowUpRightIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M4.25 9.75L9.75 4.25M9.75 4.25H5.5M9.75 4.25V8.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Types & Defaults                                                           */
/* -------------------------------------------------------------------------- */

export type ResourceLinkItem = Readonly<{
  name: string;
  description: string;
  shortDescription?: string;
  href: string;
  domain?: string;
  color?: string;
  Icon?: ComponentType<SVGProps<SVGSVGElement> & { size?: number | string }>;
  imageSrc?: string;
  letter?: string;
}>;

const DEMO_ITEMS: readonly ResourceLinkItem[] = [
  {
    name: "Vercel",
    description: "For deployment & hosting",
    shortDescription: "For hosting",
    href: "https://vercel.com",
    Icon: VercelIcon,
    color: "text-neutral-900",
  },
  {
    name: "Sentry",
    description: "For error monitoring",
    shortDescription: "For monitoring",
    href: "https://sentry.io",
    Icon: SentryIcon,
    color: "text-[#362D59]",
  },
  {
    name: "Dither.it",
    description: "For making images better",
    shortDescription: "For dithering",
    href: "https://ditherit.com",
    Icon: DitherDuotoneIcon,
    color: "text-neutral-700",
  },
  {
    name: "Product Hunt",
    description: "For new products",
    shortDescription: "For launches",
    href: "https://www.producthunt.com",
    Icon: ProductHunt,
    color: "text-[#DA552F]",
  },
];

export type ResourceLinksPanelProps = Readonly<
  {
    title?: string;
    items?: readonly ResourceLinkItem[];
    sortItems?: boolean;
  } & ComponentPropsWithoutRef<"div">
>;

function getDomain(href: string) {
  try {
    return new URL(href).hostname.replace(/^www\./, "");
  } catch {
    return href;
  }
}

/* -------------------------------------------------------------------------- */
/* Subcomponents                                                              */
/* -------------------------------------------------------------------------- */

function ListIcon({
  item,
  isActive,
}: {
  item: ResourceLinkItem;
  isActive: boolean;
}) {
  const { Icon, imageSrc, letter, color } = item;
  const iconColor = color ?? "text-neutral-800";
  const letterColor = color ?? "text-neutral-600";

  return (
    <span
      className={cn(
        "flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-[8px] transition-colors duration-200",
        isActive
          ? "bg-white shadow-[0_1px_3px_rgba(15,23,42,0.08)]"
          : "bg-[#F4F3EF]",
      )}
    >
      {imageSrc ? (
        <Image
          src={imageSrc}
          alt=""
          width={18}
          height={18}
          className="h-[18px] w-[18px] rounded object-contain"
        />
      ) : Icon ? (
        <Icon size={15} className={iconColor} />
      ) : (
        <span
          className={cn("font-sans text-[13px] font-semibold", letterColor)}
        >
          {letter}
        </span>
      )}
    </span>
  );
}

function ListRow({
  item,
  index,
  isActive,
  isDimmed,
  pillLayoutId,
  reducedMotion,
  onActivate,
}: {
  item: ResourceLinkItem;
  index: number;
  isActive: boolean;
  isDimmed: boolean;
  pillLayoutId: string;
  reducedMotion: boolean;
  onActivate: () => void;
}) {
  const domain = item.domain ?? getDomain(item.href);
  const mobileDescription = item.shortDescription ?? item.description;

  return (
    <motion.li
      initial={
        reducedMotion ? false : { opacity: 0, y: 6, filter: "blur(3px)" }
      }
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{
        duration: reducedMotion ? 0 : 0.34,
        delay: reducedMotion ? 0 : index * 0.045,
        ease: EASE_OUT,
      }}
      className="relative min-w-0"
    >
      <a
        href={item.href}
        target="_blank"
        rel="noopener noreferrer"
        onMouseEnter={onActivate}
        onFocus={onActivate}
        className={cn(
          "relative flex min-w-0 items-center gap-3 rounded-[12px] px-2.5 py-2 transition-opacity duration-200 outline-none focus-visible:ring-2 focus-visible:ring-neutral-900/15 max-[499px]:gap-2.5",
          isDimmed ? "opacity-55" : "opacity-100",
        )}
      >
        {/* Gliding shared hover highlight — zero borders, zero layout shift */}
        {isActive ? (
          <motion.span
            layoutId={pillLayoutId}
            aria-hidden="true"
            transition={reducedMotion ? { duration: 0.08 } : HOVER_PILL_SPRING}
            className="pointer-events-none absolute inset-0 rounded-[12px] bg-[#F4F3EF]"
          />
        ) : null}

        <span className="relative z-10 flex shrink-0 items-center">
          <ListIcon item={item} isActive={isActive} />
        </span>

        <div className="relative z-10 flex min-w-0 flex-1 items-center gap-3 max-[499px]:gap-2">
          {/* Desktop copy */}
          <p className="hidden min-w-0 flex-1 truncate font-sans text-[13.5px] leading-snug tracking-[-0.01em] min-[500px]:block">
            <span className="font-medium text-neutral-900">{item.name}</span>
            <span className="px-1.5 text-neutral-300">/</span>
            <span className="text-neutral-500">{item.description}</span>
          </p>

          {/* Compact mobile copy */}
          <div className="flex min-w-0 flex-1 items-baseline overflow-hidden min-[500px]:hidden">
            <span className="shrink-0 font-sans text-[12.5px] leading-snug font-medium text-neutral-900">
              {item.name}
            </span>
            <span className="shrink-0 px-1 font-sans text-[12px] text-neutral-300">
              /
            </span>
            <span className="min-w-0 truncate font-sans text-[12px] leading-snug text-neutral-500">
              {mobileDescription}
            </span>
          </div>

          {/* Domain + reserved arrow slot (zero horizontal shift on hover) */}
          <span className="flex shrink-0 items-center gap-1.5">
            <span
              className={cn(
                "font-mono text-[12px] tracking-[-0.01em] transition-colors duration-200 max-[499px]:text-[11px]",
                isActive ? "text-neutral-700" : "text-neutral-400",
              )}
            >
              {domain}
            </span>
            <span
              aria-hidden="true"
              className={cn(
                "flex size-3.5 shrink-0 items-center justify-center transition-opacity duration-200",
                isActive
                  ? "text-neutral-700 opacity-100"
                  : "text-neutral-300 opacity-0",
              )}
            >
              <ArrowUpRightIcon className="h-3.5 w-3.5" />
            </span>
          </span>
        </div>
      </a>
    </motion.li>
  );
}

/* -------------------------------------------------------------------------- */
/* ResourceLinksPanel Component                                               */
/* -------------------------------------------------------------------------- */

export const ResourceLinksPanel = forwardRef<
  HTMLDivElement,
  ResourceLinksPanelProps
>(function ResourceLinksPanel(
  {
    title = "Resources",
    items = DEMO_ITEMS,
    sortItems = true,
    className,
    ...props
  },
  ref,
) {
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const rawId = useId();
  const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const pillLayoutId = `resource-row-pill-${safeId}`;
  const reducedMotion = Boolean(useReducedMotion());

  const rows = useMemo(
    () =>
      sortItems
        ? [...items].sort((a, b) => a.name.localeCompare(b.name))
        : items,
    [items, sortItems],
  );

  return (
    <div
      ref={ref}
      data-slot="resource-links-panel"
      className={cn(
        "min-w-0 font-sans select-none max-[499px]:overflow-hidden",
        className,
      )}
      {...props}
    >
      <section>
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="text-[13.5px] font-medium tracking-[-0.015em] text-neutral-900">
            {title}
          </h3>
          <span className="font-mono text-[11px] text-neutral-400 tabular-nums">
            {rows.length}
          </span>
        </div>

        <LayoutGroup id={`resource-links-${safeId}`}>
          <ul
            onMouseLeave={() => setActiveKey(null)}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node)) {
                setActiveKey(null);
              }
            }}
            className="-mx-2.5 mt-3 flex flex-col gap-0.5"
          >
            {rows.map((item, index) => {
              const rowKey = `${item.name}-${item.href}`;
              const isActive = activeKey === rowKey;
              const isDimmed = activeKey !== null && !isActive;

              return (
                <ListRow
                  key={rowKey}
                  item={item}
                  index={index}
                  isActive={isActive}
                  isDimmed={isDimmed}
                  pillLayoutId={pillLayoutId}
                  reducedMotion={reducedMotion}
                  onActivate={() => setActiveKey(rowKey)}
                />
              );
            })}
          </ul>
        </LayoutGroup>
      </section>
    </div>
  );
});

ResourceLinksPanel.displayName = "ResourceLinksPanel";
