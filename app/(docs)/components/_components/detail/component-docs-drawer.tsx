"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

import { AdSlot } from "@/app/_shared/ads/ad-slot";
import { cn } from "@/lib/cn";
import { Tooltip } from "@/app/_shared/tooltip";
import { CopyCodeBlock, SaveScrollLink } from "@/lib/docs";

import {
  DuotoneBrowserIcon,
  DuotoneCheckIcon,
  DuotoneChevronLeftIcon,
  DuotoneChevronRightIcon,
  DuotoneClearIcon,
  DuotoneCopyIcon,
  DuotoneDocsIcon,
  DuotoneSearchIcon,
} from "../shared/duotone-icons";
import { useDocsShell } from "../shell/docs-shell-context";

type ComponentDocsDrawerProps = Readonly<{
  title?: string;
  description?: string;
  componentFile?: string;
  exportName?: string;
  usage?: string;
  cnSource?: string;
  componentSource?: string;
  previousHref?: string;
  nextHref?: string;
  mode?: "component" | "template";
  liveHref?: string;
  contactHref?: string;
  contactLabel?: string;
}>;

const INSTALL_CMD = "npm install clsx tailwind-merge motion";

/**
 * Top-right action stack (Prev/Next, animated fixed-width Copy, Docs) +
 * docked borderless right panel with light-theme code blocks and expandable full code.
 */
export function ComponentDocsDrawer({
  title = "",
  description = "",
  componentFile = "",
  exportName = "",
  usage = "",
  cnSource = "",
  componentSource = "",
  previousHref,
  nextHref,
  mode = "component",
  liveHref,
  contactHref = "/contact",
  contactLabel = "Contact me",
}: ComponentDocsDrawerProps) {
  const shell = useDocsShell();
  const [isOpen, setIsOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const [copiedInstall, setCopiedInstall] = useState(false);
  const [copiedQuickCode, setCopiedQuickCode] = useState(false);

  const openDrawer = useCallback(() => {
    setHasOpened(true);
    setIsOpen(true);
  }, []);

  const importPath = `@/${componentFile.replace(/\.tsx$/, "")}`;
  const usageSnippet = `import { ${exportName} } from "${importPath}";\n\n${usage.trim()}`;

  const copyInstall = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(INSTALL_CMD);
      setCopiedInstall(true);
      globalThis.setTimeout(() => setCopiedInstall(false), 2000);
    } catch {
      setCopiedInstall(false);
    }
  }, []);

  const copyQuickCode = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(componentSource);
      setCopiedQuickCode(true);
      globalThis.setTimeout(() => setCopiedQuickCode(false), 2000);
    } catch {
      setCopiedQuickCode(false);
    }
  }, [componentSource]);

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  return (
    <>
      {!isOpen ? (
        <div className="fixed inset-x-3 bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] z-40 flex h-12 items-center justify-between gap-1.5 rounded-2xl bg-stone-100/90 p-1.5 backdrop-blur-xl md:inset-x-auto md:top-6 md:right-6 md:bottom-auto md:left-auto md:h-9 md:justify-start md:gap-1 md:rounded-xl md:bg-stone-100/85 md:p-1">
          <Tooltip
            label="Search components"
            side="top-mobile-bottom-desktop"
            className="shrink-0 md:hidden"
          >
            <button
              type="button"
              onClick={() => shell?.openSidebarWithSearch()}
              aria-label="Search components"
              className="inline-flex size-9 cursor-pointer items-center justify-center rounded-xl bg-white/85 text-neutral-700 transition-colors hover:bg-white hover:text-neutral-950 md:size-7 md:rounded-lg"
            >
              <DuotoneSearchIcon size={16} className="md:size-3.5" />
            </button>
          </Tooltip>
          {previousHref ? (
            <Tooltip
              label="Previous component"
              side="top-mobile-bottom-desktop"
              className="shrink-0"
            >
              <SaveScrollLink
                href={previousHref}
                prefetch
                aria-label="Previous component"
                className="inline-flex size-9 cursor-pointer items-center justify-center rounded-xl bg-white/85 text-neutral-700 transition-colors hover:bg-white hover:text-neutral-950 md:size-7 md:rounded-lg"
              >
                <DuotoneChevronLeftIcon size={16} className="md:size-3.5" />
              </SaveScrollLink>
            </Tooltip>
          ) : (
            <Tooltip
              label="First component"
              side="top-mobile-bottom-desktop"
              className="shrink-0"
            >
              <button
                type="button"
                disabled
                aria-label="No previous component"
                className="inline-flex size-9 cursor-not-allowed items-center justify-center rounded-xl bg-white/55 text-neutral-400 opacity-50 md:size-7 md:rounded-lg"
              >
                <DuotoneChevronLeftIcon size={16} className="md:size-3.5" />
              </button>
            </Tooltip>
          )}

          {nextHref ? (
            <Tooltip
              label="Next component"
              side="top-mobile-bottom-desktop"
              className="shrink-0"
            >
              <SaveScrollLink
                href={nextHref}
                prefetch
                aria-label="Next component"
                className="inline-flex size-9 cursor-pointer items-center justify-center rounded-xl bg-white/85 text-neutral-700 transition-colors hover:bg-white hover:text-neutral-950 md:size-7 md:rounded-lg"
              >
                <DuotoneChevronRightIcon size={16} className="md:size-3.5" />
              </SaveScrollLink>
            </Tooltip>
          ) : (
            <Tooltip
              label="Last component"
              side="top-mobile-bottom-desktop"
              className="shrink-0"
            >
              <button
                type="button"
                disabled
                aria-label="No next component"
                className="inline-flex size-9 cursor-not-allowed items-center justify-center rounded-xl bg-white/55 text-neutral-400 opacity-50 md:size-7 md:rounded-lg"
              >
                <DuotoneChevronRightIcon size={16} className="md:size-3.5" />
              </button>
            </Tooltip>
          )}

          {mode === "template" ? (
            <>
              {liveHref ? (
                <a
                  href={liveHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-white/85 px-3 font-sans text-[13px] font-medium whitespace-nowrap text-neutral-700 transition-colors hover:bg-white hover:text-neutral-950 md:h-7 md:flex-none md:rounded-lg md:px-2.5 md:text-xs"
                >
                  <DuotoneBrowserIcon size={15} className="md:size-[13px]" />
                  <span>Live</span>
                </a>
              ) : null}
              <Link
                href={contactHref}
                className="inline-flex h-9 flex-1 cursor-pointer items-center justify-center rounded-xl bg-linear-to-b from-[#4F92FF] via-[#3982FE] to-[#256AE8] px-3 font-sans text-[13px] font-medium whitespace-nowrap text-white shadow-[0_1px_2px_rgba(37,106,232,0.22)] inset-ring inset-ring-white/20 transition-all hover:from-[#5D9BFF] hover:via-[#4389FF] hover:to-[#2D72F0] md:h-7 md:flex-none md:rounded-lg md:px-3 md:text-xs"
              >
                {contactLabel}
              </Link>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={copyQuickCode}
                aria-label={
                  copiedQuickCode
                    ? "Copied component code"
                    : "Copy component code"
                }
                className="inline-flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-white/85 px-3 font-sans text-[13px] font-medium text-neutral-700 transition-colors hover:bg-white hover:text-neutral-950 md:h-7 md:w-[78px] md:flex-none md:rounded-lg md:px-2 md:text-xs"
              >
                <AnimatePresence mode="wait" initial={false}>
                  {copiedQuickCode ? (
                    <motion.span
                      key="copied-icon"
                      initial={{ opacity: 0, scale: 0.6 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.6 }}
                      transition={{ duration: 0.16 }}
                      className="inline-flex shrink-0 text-emerald-600"
                    >
                      <DuotoneCheckIcon size={14} className="md:size-[13px]" />
                    </motion.span>
                  ) : (
                    <motion.span
                      key="copy-icon"
                      initial={{ opacity: 0, scale: 0.6 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.6 }}
                      transition={{ duration: 0.16 }}
                      className="inline-flex shrink-0"
                    >
                      <DuotoneCopyIcon size={14} className="md:size-[13px]" />
                    </motion.span>
                  )}
                </AnimatePresence>

                <span className="relative inline-flex w-10 items-center justify-center overflow-hidden">
                  <AnimatePresence mode="wait" initial={false}>
                    {copiedQuickCode ? (
                      <motion.span
                        key="copied-text"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.16 }}
                        className="text-emerald-700"
                      >
                        Copied
                      </motion.span>
                    ) : (
                      <motion.span
                        key="copy-text"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.16 }}
                      >
                        Code
                      </motion.span>
                    )}
                  </AnimatePresence>
                </span>
              </button>

              <button
                type="button"
                onClick={openDrawer}
                aria-label="Open component docs and code"
                className="inline-flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-blue-500 px-3 font-sans text-[13px] font-medium text-white transition-colors hover:bg-blue-600 md:h-7 md:flex-none md:rounded-lg md:px-2.5 md:text-xs"
              >
                <DuotoneDocsIcon size={16} className="md:size-[15px]" />
                <span>Docs</span>
              </button>
            </>
          )}
        </div>
      ) : null}

      {/* Mobile backdrop */}
      <button
        type="button"
        aria-label="Close docs"
        onClick={() => setIsOpen(false)}
        className={cn(
          "fixed inset-0 z-40 bg-neutral-900/15 transition-opacity md:hidden",
          isOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      <aside
        aria-label="Component documentation and code"
        inert={!isOpen}
        className={cn(
          "fixed inset-y-0 right-0 z-50 flex h-dvh min-h-0 w-[min(32rem,94vw)] shrink-0 flex-col overflow-hidden bg-stone-50 transition-[transform,width,opacity,margin] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[width,transform] md:static md:z-auto md:my-2 md:h-full md:max-h-full md:translate-x-0 md:rounded-2xl",
          isOpen ? "translate-x-0" : "translate-x-full md:translate-x-0",
          isOpen
            ? "md:mr-2 md:w-[500px] md:opacity-100"
            : "md:pointer-events-none md:mr-0 md:w-0 md:opacity-0",
        )}
      >
        {/* Fixed-width inner container prevents code/text reflow during panel collapse */}
        <div className="flex h-full min-h-0 w-full flex-col overflow-hidden md:w-[500px]">
          <div className="flex shrink-0 items-start justify-between gap-4 px-7 pt-4 pb-3">
            <div className="min-w-0 flex-1">
              <h2 className="font-sans text-xl font-semibold tracking-tight text-neutral-950">
                {title}
              </h2>
              <p className="mt-2 font-sans text-[13px] leading-relaxed text-neutral-600">
                {description}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close docs"
              className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center text-neutral-500 transition-colors hover:text-neutral-950"
            >
              <DuotoneClearIcon size={19} />
            </button>
          </div>

          <div className="min-h-0 flex-1 scrollbar-none space-y-7 overflow-y-auto px-7 pt-1 pb-10">
            {hasOpened ? (
              <>
                <p className="rounded-xl bg-white px-3.5 py-2.5 font-sans text-[11.5px] leading-relaxed text-neutral-500">
                  Free for personal and non-commercial projects. Attribution
                  required. Commercial usage requires written permission.{" "}
                  <Link
                    href="/license"
                    className="font-medium text-neutral-800 underline decoration-neutral-300 underline-offset-2 hover:text-neutral-950"
                  >
                    Read license
                  </Link>
                </p>

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-sans text-xs font-medium text-neutral-700">
                      Install dependencies
                    </h3>
                    <span className="font-mono text-[10px] text-neutral-400">
                      includes motion
                    </span>
                  </div>
                  <div className="flex items-center gap-2 rounded-2xl bg-white px-3.5 py-2.5">
                    <span className="font-mono text-[11px] text-neutral-400 select-none">
                      $
                    </span>
                    <code className="min-w-0 flex-1 truncate font-mono text-[11px] text-neutral-800">
                      {INSTALL_CMD}
                    </code>
                    <button
                      type="button"
                      onClick={copyInstall}
                      aria-label={
                        copiedInstall ? "Copied" : "Copy install command"
                      }
                      className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center text-neutral-500 transition-colors hover:text-neutral-950"
                    >
                      <AnimatePresence mode="wait" initial={false}>
                        {copiedInstall ? (
                          <motion.span
                            key="install-copied"
                            initial={{ opacity: 0, scale: 0.6 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.6 }}
                            transition={{ duration: 0.16 }}
                            className="inline-flex text-emerald-600"
                          >
                            <DuotoneCheckIcon size={14} />
                          </motion.span>
                        ) : (
                          <motion.span
                            key="install-copy"
                            initial={{ opacity: 0, scale: 0.6 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.6 }}
                            transition={{ duration: 0.16 }}
                            className="inline-flex"
                          >
                            <DuotoneCopyIcon size={14} />
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </button>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <h3 className="font-sans text-xs font-medium text-neutral-700">
                    Utility
                  </h3>
                  <CopyCodeBlock
                    filename="lib/cn.ts"
                    code={cnSource}
                    compact
                    borderless
                    theme="light"
                  />
                </div>

                <div className="space-y-2.5">
                  <h3 className="font-sans text-xs font-medium text-neutral-700">
                    Component code
                  </h3>
                  <CopyCodeBlock
                    filename={componentFile}
                    code={componentSource}
                    borderless
                    theme="light"
                  />
                </div>

                <div className="space-y-2.5">
                  <h3 className="font-sans text-xs font-medium text-neutral-700">
                    Usage
                  </h3>
                  <CopyCodeBlock
                    filename="Example"
                    code={usageSnippet}
                    compact
                    borderless
                    theme="light"
                  />
                </div>

                {isOpen ? (
                  <div className="pt-2">
                    <AdSlot
                      label="Component Docs · Bottom"
                      variant="rectangle"
                      slotId="8172964369"
                      eager
                    />
                  </div>
                ) : null}
              </>
            ) : null}
          </div>
        </div>
      </aside>
    </>
  );
}
