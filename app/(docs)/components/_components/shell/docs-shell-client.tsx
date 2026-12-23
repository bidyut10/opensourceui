"use client";

import { Suspense, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import type { ShowcaseNavCategoryGroup } from "@/lib/showcase";
import { cn } from "@/lib/cn";
import { Tooltip } from "@/app/_shared/tooltip";
import { useLockDocsPageScroll } from "@/app/_shared/scroll/docs-scroll";

import { DocsHeader } from "./docs-header";
import { ComponentsIndexHeader } from "./components-index-header";
import { DocsMobileDock } from "./docs-mobile-dock";
import { DocsSearchDialog } from "./docs-search-dialog";
import { DocsShellProvider } from "./docs-shell-context";
import { DocsSidebar } from "./docs-sidebar";
import {
  DuotoneChevronLeftIcon,
  DuotoneSidebarIcon,
} from "../shared/duotone-icons";

type DocsShellClientProps = Readonly<{
  categories: ShowcaseNavCategoryGroup[];
  mode?: "components" | "templates";
  children: ReactNode;
}>;

function DocsSidebarFallback() {
  return (
    <aside className="hidden w-76 shrink-0 bg-stone-50 md:my-2 md:ml-2 md:flex md:rounded-2xl" />
  );
}

export function DocsShellClient({
  categories,
  mode = "components",
  children,
}: DocsShellClientProps) {
  const pathname = usePathname();
  const isComponentsIndex =
    mode === "templates"
      ? pathname === "/templates"
      : pathname === "/components";
  const isComponentDetail =
    mode === "templates"
      ? pathname.startsWith("/templates/")
      : pathname.startsWith("/components/") &&
        !pathname.startsWith("/components/category/");
  const hideHeader = isComponentsIndex || isComponentDetail;
  const backHref = mode === "templates" ? "/templates" : "/components";
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [sidebarSearchFocusNonce, setSidebarSearchFocusNonce] = useState(0);
  const [isDesktopSidebarCollapsed, setIsDesktopSidebarCollapsed] =
    useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  useLockDocsPageScroll();

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        if (isSearchOpen) {
          setIsSearchOpen(false);
          return;
        }
        if (isSidebarOpen) {
          setIsSidebarOpen(false);
        }
        return;
      }

      const searchChord =
        event.metaKey !== event.ctrlKey && !event.shiftKey && !event.altKey;

      if (searchChord && event.key.toLowerCase() === "k") {
        const isDesktop = globalThis.matchMedia("(min-width: 768px)").matches;
        if (!isDesktop) {
          event.preventDefault();
          setIsSearchOpen(true);
          setIsSidebarOpen(false);
        }
      }
    }

    globalThis.addEventListener("keydown", onKeyDown);
    return () => globalThis.removeEventListener("keydown", onKeyDown);
  }, [isSearchOpen, isSidebarOpen]);

  const shellValue = {
    isSidebarOpen,
    toggleSidebar: () => {
      setIsSidebarOpen((open) => !open);
      setIsSearchOpen(false);
    },
    closeSidebar: () => setIsSidebarOpen(false),
    openSidebarWithSearch: () => {
      setIsSidebarOpen(true);
      setIsSearchOpen(false);
      setSidebarSearchFocusNonce((n) => n + 1);
      requestAnimationFrame(() => {
        document
          .querySelector<HTMLInputElement>("[data-sidebar-search-input]")
          ?.focus({ preventScroll: true });
      });
    },
    sidebarSearchFocusNonce,
    isDesktopSidebarCollapsed,
    toggleDesktopSidebar: () =>
      setIsDesktopSidebarCollapsed((collapsed) => !collapsed),
    isSearchOpen,
    openSearch: () => {
      setIsSearchOpen(true);
      setIsSidebarOpen(false);
    },
    closeSearch: () => setIsSearchOpen(false),
  };

  return (
    <DocsShellProvider value={shellValue}>
      <div
        data-docs-shell
        data-docs-no-header={hideHeader ? "true" : undefined}
        className="relative flex h-dvh max-h-dvh w-full min-w-0 flex-col overflow-hidden bg-white selection:bg-neutral-800 selection:text-white"
      >
        {isComponentsIndex ? (
          <ComponentsIndexHeader mode={mode} />
        ) : isComponentDetail ? null : (
          <DocsHeader />
        )}
        <div
          data-docs-body
          className="flex max-h-full min-h-0 flex-1 overflow-hidden"
        >
          {!isComponentsIndex ? (
            <Suspense fallback={<DocsSidebarFallback />}>
              <DocsSidebar
                categories={categories}
                collapsible={isComponentDetail}
                mode={mode}
              />
            </Suspense>
          ) : null}
          <div
            data-docs-content
            className="relative flex max-h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden"
          >
            {isComponentDetail ? (
              <>
                <Tooltip
                  label="Open sidebar"
                  side="bottom"
                  align="start"
                  className={cn(
                    "fixed top-5 left-5 z-40 md:top-6 md:left-6",
                    isSidebarOpen && "hidden md:inline-flex",
                    !isDesktopSidebarCollapsed && "md:hidden",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (globalThis.matchMedia("(min-width: 768px)").matches) {
                        setIsDesktopSidebarCollapsed(false);
                      } else {
                        setIsSidebarOpen(true);
                        setIsSearchOpen(false);
                      }
                    }}
                    aria-label="Open sidebar"
                    className="inline-flex size-9 cursor-pointer items-center justify-center rounded-xl bg-stone-100/85 text-neutral-700 backdrop-blur-xl transition-colors hover:bg-stone-200/75 hover:text-neutral-950"
                  >
                    <DuotoneSidebarIcon size={22} collapsed />
                  </button>
                </Tooltip>

                <div
                  className={cn(
                    "absolute top-5 right-5 z-40 flex h-9 items-center rounded-xl bg-stone-100/85 p-1 backdrop-blur-xl md:top-6 md:right-auto",
                    isSidebarOpen && "hidden md:flex",
                    isDesktopSidebarCollapsed ? "md:left-16" : "md:left-6",
                  )}
                >
                  <Link
                    href={backHref}
                    aria-label={
                      mode === "templates"
                        ? "Go back to templates"
                        : "Go back to components"
                    }
                    className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg bg-white/85 px-2.5 font-sans text-xs font-medium text-neutral-700 transition-colors hover:bg-white hover:text-neutral-950"
                  >
                    <DuotoneChevronLeftIcon size={15} />
                    <span>Go back</span>
                  </Link>
                </div>
              </>
            ) : null}
            {children}
          </div>
        </div>
        {!isComponentsIndex && !isComponentDetail ? <DocsMobileDock /> : null}
        <Suspense fallback={null}>
          <DocsSearchDialog categories={categories} />
        </Suspense>
      </div>
    </DocsShellProvider>
  );
}
