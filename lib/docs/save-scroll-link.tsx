"use client";

import Link from "next/link";
import { forwardRef, useState, type ComponentProps } from "react";

import { trackComponentClick } from "@/lib/analytics/client";
import {
  flushCurrentScroll,
  pauseScrollSaves,
  scrollMemoryKey,
} from "@/lib/navigation/scroll-memory";
import { saveShowcaseScroll } from "@/lib/showcase/scroll-restoration";

type SaveScrollLinkProps = ComponentProps<typeof Link>;

function slugFromHref(href: SaveScrollLinkProps["href"]): string | null {
  if (typeof href !== "string") return null;
  const match = /^\/components\/([a-z0-9-]+)$/.exec(href);
  return match?.[1] ?? null;
}

export const SaveScrollLink = forwardRef<
  HTMLAnchorElement,
  SaveScrollLinkProps
>(function SaveScrollLink(
  { href, onClick, onMouseEnter, onFocus, prefetch = false, ...props },
  ref,
) {
  const [hovered, setHovered] = useState(false);

  return (
    <Link
      {...props}
      ref={ref}
      href={href}
      prefetch={prefetch === false ? (hovered ? undefined : false) : prefetch}
      onMouseEnter={(event) => {
        if (!hovered) setHovered(true);
        onMouseEnter?.(event);
      }}
      onFocus={(event) => {
        if (!hovered) setHovered(true);
        onFocus?.(event);
      }}
      onClick={(event) => {
        const path =
          typeof globalThis !== "undefined" ? globalThis.location.pathname : "";
        const search =
          typeof globalThis !== "undefined" ? globalThis.location.search : "";
        flushCurrentScroll(scrollMemoryKey(path, search.replace(/^\?/, "")));
        pauseScrollSaves();
        saveShowcaseScroll();

        const slug = slugFromHref(href);
        if (slug && typeof globalThis !== "undefined") {
          trackComponentClick(globalThis.location.pathname, slug);
        }

        onClick?.(event);
      }}
    />
  );
});
