"use client";

import { useEffect, useRef } from "react";

import { cn } from "@/lib/cn";

export const ADSENSE_CLIENT_ID = "ca-pub-4335003979886463";
const ADSENSE_PREVIEW_ENABLED =
  process.env.NEXT_PUBLIC_ADSENSE_PREVIEW === "true";

export type AdSlotVariant =
  "banner" | "mobile-banner" | "rectangle" | "in-article";

type AdSlotProps = Readonly<{
  /** Descriptive name for this ad placement. */
  label: string;
  /** AdSense size preset that determines reserved width and height. */
  variant?: AdSlotVariant;
  /** 10-digit AdSense ad unit slot ID (data-ad-slot). */
  slotId?: string;
  className?: string;
}>;

const VARIANT_META: Record<
  AdSlotVariant,
  {
    sizeLabel: string;
    previewClass: string;
    liveClass: string;
    format: string;
  }
> = {
  banner: {
    sizeLabel: "Responsive Horizontal · max 728×90px",
    previewClass: "w-full min-h-[90px]",
    liveClass: "w-full",
    format: "horizontal",
  },
  "mobile-banner": {
    sizeLabel: "Mobile Leaderboard · 320×100px",
    previewClass: "w-full min-h-[100px]",
    liveClass: "w-full",
    format: "horizontal",
  },
  rectangle: {
    sizeLabel: "Medium Rectangle · ~272×250px",
    previewClass: "w-full min-h-[250px]",
    liveClass: "w-full",
    format: "auto",
  },
  "in-article": {
    sizeLabel: "In-Article / Multiplex · full width × 250px",
    previewClass: "w-full min-h-[250px]",
    liveClass: "w-full",
    format: "auto",
  },
};

declare global {
  interface Window {
    adsbygoogle?: Record<string, unknown>[];
  }
}

/**
 * Renders nothing until AdSense `slotId` is ready (or `NEXT_PUBLIC_ADSENSE_PREVIEW=true`
 * is set in `.env` to preview reserved slot boxes with neutral-50 styling).
 */
export function AdSlot({
  label,
  variant = "banner",
  slotId,
  className,
}: AdSlotProps) {
  const meta = VARIANT_META[variant];
  const pushedRef = useRef(false);

  useEffect(() => {
    if (!slotId || pushedRef.current) return;
    pushedRef.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ignore ad-blocker or script-load errors so the UI never breaks.
    }
  }, [slotId]);

  if (!slotId) {
    if (!ADSENSE_PREVIEW_ENABLED) {
      return null;
    }

    return (
      <aside
        aria-label={`Ad placement preview: ${label}`}
        data-ad-slot={label}
        className={cn(
          "flex flex-col items-center justify-center rounded-xl border border-dashed border-neutral-300 bg-neutral-50 px-4 py-3 text-center",
          meta.previewClass,
          className,
        )}
      >
        <span className="font-mono text-[10px] font-semibold tracking-[0.14em] text-neutral-500 uppercase">
          AdSense Slot · {label}
        </span>
        <span className="mt-1 font-sans text-xs font-medium text-neutral-700">
          {meta.sizeLabel}
        </span>
      </aside>
    );
  }

  return (
    <aside
      aria-label={`Advertisement: ${label}`}
      className={cn("overflow-hidden", meta.liveClass, className)}
      style={{ contain: "layout" }}
    >
      <ins
        className="adsbygoogle block w-full"
        style={{ display: "block" }}
        data-ad-client={ADSENSE_CLIENT_ID}
        data-ad-slot={slotId}
        data-ad-format={meta.format}
        data-full-width-responsive={
          meta.format === "horizontal" ? "false" : "true"
        }
      />
    </aside>
  );
}
