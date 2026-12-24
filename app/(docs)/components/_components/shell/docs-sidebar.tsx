"use client";

import Link from "next/link";

import type { ShowcaseNavCategoryGroup } from "@/lib/showcase";
import { clearScrollPosition } from "@/lib/navigation/scroll-memory";
import { clearShowcaseScroll } from "@/lib/showcase/scroll-restoration";
import { cn } from "@/lib/cn";
import { withReferralParams } from "@/lib/referral";
import { Tooltip } from "@/app/_shared/tooltip";
import { siteConfig } from "@/lib/site";
import { Button } from "@/components/buttons/glossy-action-button";
import { LogoIcon } from "@/app/(marketing)/_components/logo";
import { Sentry } from "@/icons/brands/sentry";
import { Vercel } from "@/icons/brands/vercel";

import {
  DuotoneClearIcon,
  DuotonePlusIcon,
  DuotoneSidebarIcon,
} from "../shared/duotone-icons";
import { DocsSidebarFooter } from "./docs-sidebar-footer";
import { DocsSidebarNav } from "./docs-sidebar-nav";
import { useDocsShell } from "./docs-shell-context";

type DocsSidebarProps = Readonly<{
  categories: ShowcaseNavCategoryGroup[];
  collapsible?: boolean;
  mode?: "components" | "templates";
}>;

export function DocsSidebar({
  categories,
  collapsible = false,
  mode = "components",
}: DocsSidebarProps) {
  const shell = useDocsShell();
  const isOpen = shell?.isSidebarOpen ?? false;
  const closeSidebar = shell?.closeSidebar;
  const isCollapsed =
    collapsible && (shell?.isDesktopSidebarCollapsed ?? false);
  const toggleDesktopSidebar = shell?.toggleDesktopSidebar;

  return (
    <>
      <button
        type="button"
        aria-label="Close navigation menu"
        onClick={closeSidebar}
        className={cn(
          "fixed inset-0 z-40 bg-neutral-900/20 transition-opacity md:hidden",
          isOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      <aside
        inert={isCollapsed}
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex h-dvh min-h-0 w-[min(20rem,88vw)] shrink-0 flex-col overflow-hidden bg-stone-50 transition-[transform,width,opacity,margin] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[width,transform] md:static md:z-auto md:my-2 md:h-full md:max-h-full md:translate-x-0 md:rounded-2xl",
          isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0",
          isCollapsed
            ? "md:pointer-events-none md:ml-0 md:w-0 md:opacity-0"
            : "md:ml-2 md:w-76 md:opacity-100",
        )}
      >
        {/* Fixed-width inner container prevents sidebar content from reflowing/squishing during collapse */}
        <div
          className={cn(
            "flex h-full min-h-0 w-full flex-col overflow-hidden transition-[transform,opacity,filter] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] md:w-76",
            isCollapsed
              ? "md:-translate-x-3 md:scale-[0.97] md:opacity-0 md:blur-[3px]"
              : "md:blur-0 md:translate-x-0 md:scale-100 md:opacity-100",
          )}
        >
          {collapsible ? (
            <div className="flex shrink-0 items-center justify-between gap-2 px-5 pt-4 pb-2">
              <Link
                href="/"
                onClick={() => {
                  clearScrollPosition("/");
                  clearShowcaseScroll();
                  closeSidebar?.();
                }}
                aria-label="Opensource UI home"
                className="inline-flex min-w-0 cursor-pointer items-center gap-2 py-0.5"
              >
                <LogoIcon className="size-6 shrink-0" />
              </Link>

              <Tooltip
                label="Collapse sidebar"
                side="bottom"
                align="end"
                className="hidden shrink-0 md:inline-flex"
              >
                <button
                  type="button"
                  onClick={toggleDesktopSidebar}
                  aria-label="Collapse sidebar"
                  className="inline-flex size-8 cursor-pointer items-center justify-center text-neutral-600 transition-colors hover:text-neutral-950"
                >
                  <DuotoneSidebarIcon size={22} collapsed={isCollapsed} />
                </button>
              </Tooltip>

              <button
                type="button"
                onClick={closeSidebar}
                aria-label="Close menu"
                className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center text-neutral-600 transition-colors hover:text-neutral-950 md:hidden"
              >
                <DuotoneClearIcon size={18} />
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between px-5 py-3 md:hidden">
              <p className="font-mono text-[10px] tracking-[0.12em] text-neutral-500 uppercase">
                Menu
              </p>
              <button
                type="button"
                onClick={closeSidebar}
                aria-label="Close menu"
                className="inline-flex size-8 items-center justify-center rounded-md text-neutral-600 transition-colors hover:bg-stone-200/70 hover:text-neutral-950"
              >
                <DuotoneClearIcon size={16} />
              </button>
            </div>
          )}

          <div className="relative flex max-h-full min-h-0 flex-1 flex-col overflow-hidden">
            <DocsSidebarNav
              categories={categories}
              onNavigate={closeSidebar}
              categoryClickable={!collapsible}
              showSearch={collapsible}
              itemHrefPrefix={
                mode === "templates" ? "/templates" : "/components"
              }
              searchPlaceholder={
                mode === "templates"
                  ? "Search templates..."
                  : "Search components..."
              }
              sectionLabel={mode === "templates" ? "Templates" : "Components"}
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-16 bg-linear-to-t from-stone-50 via-stone-50/90 to-transparent"
            />
          </div>

          {collapsible ? (
            <div className="shrink-0 space-y-2.5 px-5 pt-2 pb-4">
              <Button
                href={mode === "templates" ? "/components" : "/templates"}
                variant="secondary"
                size="sm"
                fullWidth
                withArrow
                onClick={closeSidebar}
                className="h-9 cursor-pointer"
              >
                {mode === "templates"
                  ? "Browse Components"
                  : "Browse Templates"}
              </Button>

              <div className="flex h-9 w-full items-center gap-1 rounded-xl bg-stone-200/70 p-1">
                <Tooltip label="Vercel" side="top" align="start">
                  <a
                    href={withReferralParams(
                      "https://vercel.com/open-source-program",
                      { medium: "sponsor", campaign: "sidebar" },
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Sponsored by Vercel"
                    className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-white/95 text-neutral-900 transition-colors hover:bg-white"
                  >
                    <Vercel size={13} />
                  </a>
                </Tooltip>
                <Tooltip label="Sentry" side="top">
                  <a
                    href={withReferralParams("https://sentry.io", {
                      medium: "sponsor",
                      campaign: "sidebar",
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Sponsored by Sentry"
                    className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-white/95 text-neutral-900 transition-colors hover:bg-white"
                  >
                    <Sentry size={14} />
                  </a>
                </Tooltip>
                <Link
                  href={siteConfig.sponsorship.path}
                  prefetch
                  onClick={closeSidebar}
                  aria-label="Add your logo as a sponsor"
                  className="inline-flex h-7 flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg bg-white/75 px-2 font-sans text-xs font-medium whitespace-nowrap text-neutral-800 transition-colors hover:text-[#3982FE]"
                >
                  <DuotonePlusIcon size={13} />
                  <span>Add your logo</span>
                </Link>
              </div>
            </div>
          ) : (
            <DocsSidebarFooter />
          )}
        </div>
      </aside>
    </>
  );
}
