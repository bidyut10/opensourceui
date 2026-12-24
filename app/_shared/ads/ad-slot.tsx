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
    liveClass: "w-full max-h-[140px]",
    format: "auto",
  },
  "mobile-banner": {
    sizeLabel: "Mobile Leaderboard · 320×100px",
    previewClass: "w-full min-h-[100px]",
    liveClass: "w-full max-h-[140px]",
    format: "auto",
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

/** Push queue; adsbygoogle.js sets `loaded` once it has taken over the queue. */
type AdsByGoogleQueue = Record<string, unknown>[] & { loaded?: boolean };

declare global {
  interface Window {
    adsbygoogle?: AdsByGoogleQueue;
  }
}

/** How often to check whether adsbygoogle.js has loaded before requesting an ad. */
const ADSENSE_READY_POLL_MS = 250;
/** Stop waiting after ~60s (e.g. script blocked by an ad blocker). */
const ADSENSE_READY_MAX_ATTEMPTS = 240;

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
  const insRef = useRef<HTMLModElement>(null);

  useEffect(() => {
    if (!slotId || pushedRef.current) return;

    // `adsbygoogle.push({})` is not tied to a specific <ins>: AdSense fills the
    // next unfilled slot when it processes the queue. Pushing before the script
    // has loaded queues a request that can outlive this component (e.g. after a
    // client-side navigation), leaving more pushes than <ins> elements and
    // triggering AdSense's "already have ads in them" TagError. So only push
    // once the script is ready and while this slot is still mounted and empty.
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let attempts = 0;

    const tryPush = () => {
      if (cancelled || pushedRef.current) return;

      const ins = insRef.current;
      if (
        !ins ||
        !ins.isConnected ||
        ins.hasAttribute("data-adsbygoogle-status")
      ) {
        return;
      }

      const queue = window.adsbygoogle;
      const isJsdom =
        typeof navigator !== "undefined" && /jsdom/i.test(navigator.userAgent);
      const hasWidth = isJsdom || ins.getBoundingClientRect().width > 0;

      if (!queue || queue.loaded !== true || !hasWidth) {
        if (attempts < ADSENSE_READY_MAX_ATTEMPTS) {
          attempts += 1;
          timer = setTimeout(tryPush, ADSENSE_READY_POLL_MS);
        }
        return;
      }

      pushedRef.current = true;
      try {
        queue.push({});
      } catch {
        // Ignore ad-blocker or script-load errors so the UI never breaks.
      }
    };

    tryPush();

    return () => {
      cancelled = true;
      if (timer !== undefined) clearTimeout(timer);
    };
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
      data-ad-slot-box=""
      className={cn("overflow-hidden", meta.liveClass, className)}
      style={{ contain: "layout" }}
    >
      <ins
        ref={insRef}
        className="adsbygoogle block w-full"
        style={{ display: "block" }}
        data-ad-client={ADSENSE_CLIENT_ID}
        data-ad-slot={slotId}
        data-ad-format={meta.format}
        data-full-width-responsive="true"
      />
    </aside>
  );
}
