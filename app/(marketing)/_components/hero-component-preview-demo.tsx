"use client";

import { useCallback, useEffect, useRef, useState, type SVGProps } from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from "motion/react";
import { LogoIcon } from "@/app/(marketing)/_components/logo";
import {
  DuotoneCheckIcon,
  DuotoneChevronLeftIcon,
  DuotoneChevronRightIcon,
  DuotoneCopyIcon,
  DuotoneDocsIcon,
  DuotoneSearchIcon,
  DuotoneSidebarIcon,
} from "@/app/(docs)/components/_components/shared/duotone-icons";
import { AppDock } from "@/components/docks/app-dock";
import { MacDock } from "@/components/docks/mac-dock";
import { AppleNotificationBanner } from "@/components/notifications/apple-notification-banner";
import { TwitterPostCard } from "@/components/socials/twitter-post-card";
import { CompassWidget } from "@/components/widgets/compass-widget";
import { Sentry } from "@/icons/brands/sentry";
import { Vercel } from "@/icons/brands/vercel";
import { cn } from "@/lib/cn";

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

type DemoSlug =
  "mac-dock" | "compass" | "apple-notification" | "twitter-post" | "app-dock";

type DemoStep =
  | "idle"
  | "browse-compass"
  | "browse-notification"
  | "browse-social"
  | "move-search"
  | "typing"
  | "move-item"
  | "select-dock"
  | "move-docs"
  | "open-docs"
  | "move-copy"
  | "copied";

function DemoCursorSvg(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      {...props}
    >
      <path
        d="M5.5 3.5L19.5 10.2L12.8 12.6L10.2 19.3L5.5 3.5Z"
        fill="#18181b"
        stroke="#ffffff"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const DEMO_CATEGORIES = [
  {
    category: "Docks",
    items: [
      { slug: "app-dock", title: "App Dock" },
      { slug: "mac-dock", title: "Mac Dock" },
    ],
  },
  {
    category: "Widgets",
    items: [{ slug: "compass", title: "Compass" }],
  },
  {
    category: "Notifications",
    items: [{ slug: "apple-notification", title: "Apple Notification" }],
  },
  {
    category: "Socials",
    items: [{ slug: "twitter-post", title: "Twitter Post" }],
  },
] as const;

export function HeroComponentPreviewDemo() {
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { amount: 0.25 });
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [step, setStep] = useState<DemoStep>(
    prefersReducedMotion ? "copied" : "idle",
  );
  const [typedQuery, setTypedQuery] = useState(
    prefersReducedMotion ? "dock" : "",
  );
  const [selectedSlug, setSelectedSlug] = useState<DemoSlug>(
    prefersReducedMotion ? "app-dock" : "mac-dock",
  );
  const [docsOpen, setDocsOpen] = useState(prefersReducedMotion);
  const [copied, setCopied] = useState(prefersReducedMotion);
  const [cursorPos, setCursorPos] = useState({ x: 260, y: 180 });
  const [clicking, setClicking] = useState(false);

  const moveCursorTo = useCallback((targetName: string) => {
    const root = containerRef.current;
    if (!root) return;

    const candidates = root.querySelectorAll<HTMLElement>(
      `[data-demo-target="${targetName}"]`,
    );
    let el: HTMLElement | null = null;
    for (const candidate of candidates) {
      if (candidate.offsetParent !== null) {
        el = candidate;
        break;
      }
    }
    if (!el) return;

    const rootRect = root.getBoundingClientRect();
    const rect = el.getBoundingClientRect();
    setCursorPos({
      x: rect.left - rootRect.left + rect.width * 0.55,
      y: rect.top - rootRect.top + rect.height * 0.6,
    });
  }, []);

  useEffect(() => {
    if (prefersReducedMotion || !isInView) return;

    const timers: number[] = [];
    const schedule = (ms: number, fn: () => void) => {
      timers.push(window.setTimeout(fn, ms));
    };

    const runCycle = () => {
      setStep("idle");
      setTypedQuery("");
      setSelectedSlug("mac-dock");
      setDocsOpen(false);
      setCopied(false);
      setClicking(false);
      moveCursorTo("preview-center");

      // Beat 1: Click Compass in sidebar (or Next on mobile)
      schedule(1100, () => {
        setStep("browse-compass");
        moveCursorTo("item-compass");
      });
      schedule(1650, () => {
        setClicking(true);
        setSelectedSlug("compass");
      });
      schedule(1820, () => setClicking(false));

      // Beat 2: Click Apple Notification
      schedule(2600, () => {
        setStep("browse-notification");
        moveCursorTo("item-apple-notification");
      });
      schedule(3150, () => {
        setClicking(true);
        setSelectedSlug("apple-notification");
      });
      schedule(3320, () => setClicking(false));

      // Beat 3: Click Twitter Post (Social card)
      schedule(4100, () => {
        setStep("browse-social");
        moveCursorTo("item-twitter-post");
      });
      schedule(4650, () => {
        setClicking(true);
        setSelectedSlug("twitter-post");
      });
      schedule(4820, () => setClicking(false));

      // Beat 4: Search "dock"
      schedule(5650, () => {
        setStep("move-search");
        moveCursorTo("search");
      });
      schedule(6200, () => {
        setClicking(true);
        setStep("typing");
      });
      schedule(6360, () => setClicking(false));
      schedule(6480, () => setTypedQuery("d"));
      schedule(6620, () => setTypedQuery("do"));
      schedule(6760, () => setTypedQuery("doc"));
      schedule(6900, () => setTypedQuery("dock"));

      // Beat 5: Select App Dock
      schedule(7400, () => {
        setStep("move-item");
        moveCursorTo("item-app-dock");
      });
      schedule(7950, () => {
        setClicking(true);
        setStep("select-dock");
        setSelectedSlug("app-dock");
      });
      schedule(8120, () => setClicking(false));

      // Beat 6: Open Docs drawer
      schedule(8850, () => {
        setStep("move-docs");
        moveCursorTo("docs-btn");
      });
      schedule(9400, () => {
        setClicking(true);
        setStep("open-docs");
        setDocsOpen(true);
      });
      schedule(9570, () => setClicking(false));

      // Beat 7: Copy code
      schedule(10350, () => {
        setStep("move-copy");
        moveCursorTo("copy-btn");
      });
      schedule(10900, () => {
        setClicking(true);
        setStep("copied");
        setCopied(true);
      });
      schedule(11070, () => setClicking(false));

      // Loop cleanly
      schedule(13400, runCycle);
    };

    runCycle();

    return () => {
      for (const id of timers) {
        window.clearTimeout(id);
      }
    };
  }, [isInView, moveCursorTo, prefersReducedMotion]);

  const filteredCategories = DEMO_CATEGORIES.map((group) => {
    const q = typedQuery.trim().toLowerCase();
    if (!q) return group;
    if (group.category.toLowerCase().includes(q)) return group;
    const matched = group.items.filter((item) =>
      item.title.toLowerCase().includes(q),
    );
    return matched.length > 0 ? { ...group, items: matched } : null;
  }).filter((g): g is NonNullable<typeof g> => g !== null);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none relative flex h-[430px] w-full overflow-hidden bg-white select-none md:h-[540px]"
    >
      {/* Left Collapsible Sidebar (desktop md+ replica) */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between rounded-2xl bg-stone-50 p-3.5 md:my-2 md:ml-2 md:flex">
        <div className="min-h-0 flex-1 overflow-hidden">
          <div className="flex items-center justify-between px-1.5 pt-0.5 pb-2.5">
            <div className="inline-flex items-center gap-1.5">
              <LogoIcon className="size-5 shrink-0" />
            </div>
            <span className="inline-flex size-6 items-center justify-center text-neutral-500">
              <DuotoneSidebarIcon size={17} />
            </span>
          </div>

          {/* Search input */}
          <div
            data-demo-target="search"
            className="relative flex h-8 items-center rounded-xl bg-white px-2.5"
          >
            <DuotoneSearchIcon
              size={13}
              className="mr-2 shrink-0 text-neutral-400"
            />
            <span className="font-sans text-[11.5px] text-neutral-800">
              {typedQuery || (
                <span className="text-neutral-400">Search components...</span>
              )}
              {step === "typing" ? (
                <span className="ml-px inline-block h-3 w-[1.5px] animate-pulse bg-[#3982FE] align-middle" />
              ) : null}
            </span>
          </div>

          {/* Filtered category tree */}
          <div className="mt-3 space-y-3 px-1">
            {filteredCategories.map((group) => (
              <div key={group.category}>
                <p className="font-sans text-[11.5px] font-medium text-neutral-900">
                  {group.category}
                </p>
                <ul className="mt-1 space-y-0.5 border-l border-neutral-200 pl-2.5">
                  {group.items.map((item) => {
                    const isActive = selectedSlug === item.slug;
                    return (
                      <li
                        key={item.slug}
                        data-demo-target={`item-${item.slug}`}
                        className={cn(
                          "rounded-md px-2 py-1 font-sans text-[11.5px] transition-colors",
                          isActive
                            ? "bg-white font-medium text-neutral-950"
                            : "text-neutral-500",
                        )}
                      >
                        {item.title}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar bottom CTA + Sponsor pill */}
        <div className="space-y-2 pt-2">
          <div className="flex h-8 w-full items-center justify-center rounded-xl bg-linear-to-b from-[#4F92FF] via-[#3982FE] to-[#256AE8] font-sans text-[11.5px] font-medium text-white">
            Browse Templates
          </div>
          <div className="flex h-8 items-center gap-1 rounded-xl bg-stone-200/70 p-1">
            <span className="inline-flex size-6 items-center justify-center rounded-lg bg-white/95 text-neutral-900">
              <Vercel size={11} />
            </span>
            <span className="inline-flex size-6 items-center justify-center rounded-lg bg-white/95 text-neutral-900">
              <Sentry size={12} />
            </span>
            <span className="flex-1 truncate rounded-lg bg-white/80 px-2 py-1 text-center font-sans text-[10px] font-medium text-neutral-600">
              Add your logo
            </span>
          </div>
        </div>
      </aside>

      {/* Main Center Preview Area */}
      <div className="relative flex min-w-0 flex-1 flex-col items-center justify-center bg-white p-6">
        {/* Mobile-only top-left sidebar icon */}
        <span className="absolute top-3.5 left-3.5 inline-flex size-8 items-center justify-center text-neutral-700 md:hidden">
          <DuotoneSidebarIcon size={19} collapsed />
        </span>

        {/* Go back pill (top-right on mobile, top-left on desktop) */}
        <div className="absolute top-3.5 right-3.5 flex h-8 items-center rounded-xl bg-stone-100/90 p-1 md:top-4 md:right-auto md:left-4">
          <span className="inline-flex h-6 items-center gap-1 rounded-lg bg-white/90 px-2 font-sans text-[11px] font-medium text-neutral-700">
            <DuotoneChevronLeftIcon size={13} />
            <span>Go back</span>
          </span>
        </div>

        {/* Floating action bar */}
        {!docsOpen ? (
          <div className="absolute bottom-3.5 left-1/2 z-20 flex h-8 -translate-x-1/2 items-center gap-1 rounded-xl bg-stone-100/90 p-1 md:top-4 md:right-4 md:bottom-auto md:left-auto md:translate-x-0">
            <span
              data-demo-target="search"
              className="inline-flex size-6 items-center justify-center rounded-lg bg-white/90 text-neutral-700 md:hidden"
            >
              <DuotoneSearchIcon size={12} />
            </span>
            <span className="inline-flex size-6 items-center justify-center rounded-lg bg-white/90 text-neutral-600">
              <DuotoneChevronLeftIcon size={12} />
            </span>
            <span
              data-demo-target={
                selectedSlug === "mac-dock"
                  ? "item-compass"
                  : selectedSlug === "compass"
                    ? "item-apple-notification"
                    : selectedSlug === "apple-notification"
                      ? "item-twitter-post"
                      : undefined
              }
              className="inline-flex size-6 items-center justify-center rounded-lg bg-white/90 text-neutral-600"
            >
              <DuotoneChevronRightIcon size={12} />
            </span>
            <span className="inline-flex h-6 items-center gap-1 rounded-lg bg-white/90 px-2 font-sans text-[11px] font-medium text-neutral-700">
              <DuotoneCopyIcon size={12} />
              <span>Copy</span>
            </span>
            <span
              data-demo-target="docs-btn"
              className="inline-flex h-6 items-center gap-1 rounded-lg bg-white/90 px-2 font-sans text-[11px] font-medium text-neutral-700"
            >
              <DuotoneDocsIcon size={12} />
              <span>Docs</span>
            </span>
          </div>
        ) : null}

        {/* Mobile quick-pick pill when typing "dock" */}
        <AnimatePresence>
          {typedQuery.length > 0 && selectedSlug !== "app-dock" ? (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              className="absolute bottom-14 left-1/2 z-20 -translate-x-1/2 rounded-xl bg-stone-100/95 p-1.5 shadow-sm md:hidden"
            >
              <div
                data-demo-target="item-app-dock"
                className="rounded-lg bg-white px-3 py-1.5 font-sans text-xs font-medium text-neutral-900"
              >
                App Dock
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Center Live Component Preview */}
        <div
          data-demo-target="preview-center"
          inert
          className="flex items-center justify-center"
        >
          <AnimatePresence mode="wait">
            {selectedSlug === "mac-dock" ? (
              <motion.div
                key="preview-mac-dock"
                initial={{ opacity: 0, scale: 0.96, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: -6 }}
                transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
                className="scale-[0.76] md:scale-[0.9]"
              >
                <MacDock />
              </motion.div>
            ) : selectedSlug === "compass" ? (
              <motion.div
                key="preview-compass"
                initial={{ opacity: 0, scale: 0.96, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: -6 }}
                transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
                className="scale-[0.82] md:scale-[0.95]"
              >
                <CompassWidget />
              </motion.div>
            ) : selectedSlug === "apple-notification" ? (
              <motion.div
                key="preview-notification"
                initial={{ opacity: 0, scale: 0.96, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: -6 }}
                transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
                className="scale-[0.8] md:scale-[0.92]"
              >
                <AppleNotificationBanner />
              </motion.div>
            ) : selectedSlug === "twitter-post" ? (
              <motion.div
                key="preview-social"
                initial={{ opacity: 0, scale: 0.96, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: -6 }}
                transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
                className="scale-[0.72] md:scale-[0.82]"
              >
                <TwitterPostCard />
              </motion.div>
            ) : (
              <motion.div
                key="preview-app-dock"
                initial={{ opacity: 0, scale: 0.96, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: -6 }}
                transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                className="scale-[0.74] md:scale-[0.86]"
              >
                <AppDock />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Right Docs & Copy Drawer */}
      <AnimatePresence>
        {docsOpen ? (
          <motion.aside
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 256, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
            className="hidden shrink-0 overflow-hidden md:my-2 md:mr-2 md:block"
          >
            <div className="flex h-full w-64 flex-col rounded-2xl bg-stone-50 p-4">
              <div className="flex items-center justify-between">
                <p className="font-sans text-xs font-semibold text-stone-900">
                  App Dock
                </p>
                <span
                  data-demo-target="copy-btn"
                  className={cn(
                    "inline-flex h-6 items-center gap-1 rounded-lg px-2 font-sans text-[11px] font-medium transition-colors",
                    copied ? "text-emerald-700" : "bg-white text-stone-700",
                  )}
                >
                  {copied ? (
                    <>
                      <DuotoneCheckIcon size={11} />
                    </>
                  ) : (
                    <>
                      <DuotoneCopyIcon size={11} />
                    </>
                  )}
                </span>
              </div>

              <p className="mt-1.5 font-sans text-[11px] leading-relaxed text-stone-500">
                Floating macOS-style app dock with spring magnification.
              </p>

              <div className="mt-4 space-y-2.5">
                <div>
                  <p className="font-sans text-[10px] font-medium text-stone-400">
                    Install
                  </p>
                  <div className="mt-1 rounded-xl bg-white p-2.5 font-mono text-[10px] text-stone-700">
                    npm i clsx tailwind-merge motion
                  </div>
                </div>

                <div>
                  <p className="font-sans text-[10px] font-medium text-stone-400">
                    Usage
                  </p>
                  <div className="mt-1 rounded-xl bg-white p-2.5 font-mono text-[10px] leading-relaxed text-stone-700">
                    <div>{`import { AppDock }`}</div>
                    <div className="text-stone-400">{`  from "@/components/docks/app-dock";`}</div>
                    <div className="mt-1 text-[#256AE8]">{`<AppDock />`}</div>
                  </div>
                </div>
              </div>
            </div>
          </motion.aside>
        ) : null}
      </AnimatePresence>

      {/* Mobile Docs sheet overlay */}
      <AnimatePresence>
        {docsOpen ? (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
            className="absolute inset-x-3 bottom-3 z-30 rounded-2xl bg-stone-50 p-3.5 shadow-lg md:hidden"
          >
            <div className="flex items-center justify-between">
              <p className="font-sans text-xs font-semibold text-stone-900">
                App Dock
              </p>
              <span
                data-demo-target="copy-btn"
                className={cn(
                  "inline-flex h-6 items-center gap-1 rounded-lg px-2 font-sans text-[11px] font-medium transition-colors",
                  copied
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-white text-stone-700",
                )}
              >
                {copied ? (
                  <>
                    <DuotoneCheckIcon size={11} />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <DuotoneCopyIcon size={11} />
                    <span>Copy</span>
                  </>
                )}
              </span>
            </div>
            <div className="mt-2 rounded-xl bg-white p-2.5 font-mono text-[10px] text-[#256AE8]">
              {`<AppDock />`}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Animated Cursor */}
      {!prefersReducedMotion ? (
        <motion.div
          className="pointer-events-none absolute top-0 left-0 z-40"
          animate={{
            x: cursorPos.x,
            y: cursorPos.y,
            scale: clicking ? 0.86 : 1,
          }}
          transition={{
            x: { duration: 0.5, ease: EASE_OUT_EXPO },
            y: { duration: 0.5, ease: EASE_OUT_EXPO },
            scale: { duration: 0.14, ease: "easeOut" },
          }}
        >
          <DemoCursorSvg className="drop-shadow-[0_3px_6px_rgba(0,0,0,0.22)]" />
          {clicking ? (
            <span className="absolute -top-1 -left-1 size-5 animate-ping rounded-full bg-[#3982FE]/35" />
          ) : null}
        </motion.div>
      ) : null}
    </div>
  );
}
