"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";

import {
  getPageScroller,
  pauseScrollSaves,
  readCurrentScroll,
  readScrollPosition,
  saveScrollPosition,
  scrollMemoryKey,
  scrollSavesPaused,
  writeCurrentScroll,
} from "@/lib/navigation/scroll-memory";

/**
 * Remembers each page's scroll (window, or the docs panel) and restores it
 * when the user comes back from Next / Previous or the browser back button.
 */
export function ScrollMemory() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const key = scrollMemoryKey(pathname, searchParams.toString());

  useEffect(() => {
    const onPopState = () => pauseScrollSaves();
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    const saved = readScrollPosition(key);
    let raf = 0;
    let saveTimer: number | undefined;

    pauseScrollSaves(350);
    if (saved !== null && saved > 0) {
      raf = requestAnimationFrame(() => {
        writeCurrentScroll(saved);
      });
    }

    const onScroll = () => {
      if (scrollSavesPaused()) return;
      if (saveTimer !== undefined) window.clearTimeout(saveTimer);
      saveTimer = window.setTimeout(() => {
        saveTimer = undefined;
        if (!scrollSavesPaused()) {
          saveScrollPosition(key, readCurrentScroll());
        }
      }, 200);
    };

    const scroller = getPageScroller();
    const target: HTMLElement | Window = scroller ?? window;
    target.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      if (raf) cancelAnimationFrame(raf);
      if (saveTimer !== undefined) window.clearTimeout(saveTimer);
      target.removeEventListener("scroll", onScroll);
    };
  }, [key]);

  return null;
}
