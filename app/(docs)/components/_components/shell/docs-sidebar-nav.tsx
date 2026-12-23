"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { animate, motion, useReducedMotion } from "motion/react";
import { usePathname } from "next/navigation";

import { usePanelWheelScroll } from "@/app/_shared/scroll/docs-scroll";

import {
  getHydratedSearchParam,
  useHydratedSearchParams,
} from "@/app/_shared/navigation/use-hydrated-search-params";

import { SaveScrollLink } from "@/lib/docs";
import { cn } from "@/lib/cn";
import {
  categoryNameFromSlug,
  getCategoryPath,
} from "@/lib/showcase/category-slug";
import { resolveShowcaseCategory } from "@/lib/showcase/resolve-category";
import type { ShowcaseNavCategoryGroup } from "@/lib/showcase";

import {
  DuotoneClearIcon,
  DuotoneGridIcon,
  DuotoneHomeIcon,
  DuotoneSearchIcon,
} from "../shared/duotone-icons";
import { ShowcaseNewBadge } from "../shared/showcase-new-badge";
import { useDocsShell } from "./docs-shell-context";

type DocsSidebarNavProps = Readonly<{
  categories: ShowcaseNavCategoryGroup[];
  onNavigate?: () => void;
  categoryClickable?: boolean;
  showSearch?: boolean;
  itemHrefPrefix?: string;
  searchPlaceholder?: string;
  sectionLabel?: string;
}>;

const ACTIVE_PILL_SPRING = {
  type: "spring",
  stiffness: 380,
  damping: 30,
  mass: 0.75,
} as const;

function scrollActiveIntoNavView(
  nav: HTMLElement,
  target: HTMLElement,
  reducedMotion: boolean,
): ReturnType<typeof animate> | null {
  const navRect = nav.getBoundingClientRect();
  const targetRect = target.getBoundingClientRect();
  const offset =
    targetRect.top - navRect.top - navRect.height / 2 + targetRect.height / 2;
  const maxScroll = Math.max(0, nav.scrollHeight - nav.clientHeight);
  const nextTop = Math.max(0, Math.min(maxScroll, nav.scrollTop + offset));

  if (Math.abs(nextTop - nav.scrollTop) < 2) return null;

  if (reducedMotion) {
    nav.scrollTop = nextTop;
    return null;
  }

  return animate(nav.scrollTop, nextTop, {
    duration: 0.44,
    ease: [0.22, 1, 0.36, 1],
    onUpdate: (latest) => {
      nav.scrollTop = latest;
    },
  });
}

export function DocsSidebarNav({
  categories,
  onNavigate,
  categoryClickable = true,
  showSearch = false,
  itemHrefPrefix = "/components",
  searchPlaceholder = "Search components...",
  sectionLabel = "Components",
}: DocsSidebarNavProps) {
  const navRef = useRef<HTMLElement>(null);
  const activeRef = useRef<HTMLElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [sidebarQuery, setSidebarQuery] = useState("");
  const shell = useDocsShell();
  const focusNonce = shell?.sidebarSearchFocusNonce ?? 0;

  useEffect(() => {
    if (focusNonce === 0) return;
    const frame = requestAnimationFrame(() => {
      searchInputRef.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [focusNonce]);
  const pathname = usePathname();
  const searchParams = useHydratedSearchParams();

  usePanelWheelScroll(navRef);

  const activeSlug = pathname.startsWith("/components/category/")
    ? null
    : pathname.startsWith(`${itemHrefPrefix}/`)
      ? pathname.replace(`${itemHrefPrefix}/`, "")
      : null;

  const categoryParam = getHydratedSearchParam(searchParams, "category");
  const categoryFromPath = pathname.startsWith("/components/category/")
    ? categoryNameFromSlug(pathname.replace("/components/category/", ""))
    : null;

  const activeCategory =
    (categoryParam
      ? resolveShowcaseCategory(categories, categoryParam)?.category
      : null) ??
    (categoryFromPath
      ? resolveShowcaseCategory(categories, categoryFromPath)?.category
      : null) ??
    (activeSlug
      ? categories.find((group) =>
          group.items.some((item) => item.slug === activeSlug),
        )?.category
      : null) ??
    "";

  const isBrowseAll =
    pathname === "/components" &&
    !getHydratedSearchParam(searchParams, "category") &&
    !getHydratedSearchParam(searchParams, "q");

  useEffect(() => {
    if (!activeCategory && !activeSlug) return;

    let scrollAnim: ReturnType<typeof animate> | null = null;

    const run = () => {
      const nav = navRef.current;
      const target = activeRef.current;
      if (!nav || !target) return;
      scrollAnim?.stop();
      scrollAnim = scrollActiveIntoNavView(nav, target, prefersReducedMotion);
    };

    const frame = requestAnimationFrame(run);
    const timer = window.setTimeout(run, 80);

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      scrollAnim?.stop();
    };
  }, [pathname, activeCategory, activeSlug, prefersReducedMotion]);

  const filteredCategories = useMemo(() => {
    const normalized = sidebarQuery.trim().toLowerCase();
    if (!normalized) return categories;

    return categories
      .map((group) => {
        if (group.category.toLowerCase().includes(normalized)) {
          return group;
        }
        const matchedItems = group.items.filter(
          (item) =>
            item.title.toLowerCase().includes(normalized) ||
            item.slug.toLowerCase().includes(normalized),
        );
        if (matchedItems.length === 0) return null;
        return { ...group, items: matchedItems };
      })
      .filter((group): group is ShowcaseNavCategoryGroup => group !== null);
  }, [categories, sidebarQuery]);

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      {showSearch ? (
        <div className="shrink-0 px-5 pt-2 pb-3">
          <label className="group relative flex items-center">
            <DuotoneSearchIcon
              size={14}
              className="pointer-events-none absolute left-3 text-neutral-400 transition-colors group-focus-within:text-neutral-950 group-hover:text-neutral-700"
            />
            <input
              ref={searchInputRef}
              data-sidebar-search-input
              type="text"
              value={sidebarQuery}
              onChange={(event) => setSidebarQuery(event.target.value)}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="h-9 w-full rounded-xl bg-white pr-8 pl-8.5 font-sans text-base text-neutral-900 placeholder:text-neutral-400 focus:bg-white focus:outline-none md:text-xs"
            />
            {sidebarQuery.length > 0 ? (
              <button
                type="button"
                onClick={() => setSidebarQuery("")}
                aria-label="Clear search"
                className="absolute right-2 inline-flex size-5 cursor-pointer items-center justify-center rounded-full text-neutral-500 transition-colors hover:text-neutral-950"
              >
                <DuotoneClearIcon size={13} />
              </button>
            ) : null}
          </label>
        </div>
      ) : null}

      <nav
        ref={navRef}
        aria-label="Component documentation"
        className="scrollbar-hover data-docs-panel-scroll min-h-0 flex-1 overflow-y-auto overscroll-y-contain px-5 py-3"
      >
        {!showSearch ? (
          <>
            <p className="mt-2 mb-2 font-sans text-xs font-medium text-neutral-500">
              Getting started
            </p>
            <ul className="mb-6 space-y-1">
              <li>
                <Link
                  href="/"
                  onClick={onNavigate}
                  className="flex items-center gap-2 py-1 font-sans text-sm text-neutral-600 transition-colors hover:text-neutral-950"
                >
                  <DuotoneHomeIcon
                    size={13}
                    className="shrink-0 text-neutral-500"
                  />
                  Home
                </Link>
              </li>
              <li>
                <SaveScrollLink
                  href="/components"
                  onClick={onNavigate}
                  className={cn(
                    "flex items-center gap-2 py-1 font-sans text-sm transition-colors",
                    isBrowseAll
                      ? "font-medium text-neutral-950"
                      : "text-neutral-600 hover:text-neutral-950",
                  )}
                >
                  <DuotoneGridIcon
                    size={13}
                    className="shrink-0 text-neutral-500"
                  />
                  All components
                </SaveScrollLink>
              </li>
            </ul>
          </>
        ) : null}

        <p className="mb-3 font-sans text-xs font-medium text-neutral-500">
          {sectionLabel}
        </p>

        {filteredCategories.length > 0 ? (
          <div className="space-y-5">
            {filteredCategories.map((group) => {
              const isCategoryActive =
                !isBrowseAll &&
                group.category === activeCategory &&
                !activeSlug;

              return (
                <div key={group.category}>
                  {categoryClickable ? (
                    <SaveScrollLink
                      href={getCategoryPath(group.category)}
                      onClick={onNavigate}
                      ref={
                        isCategoryActive
                          ? (node) => {
                              activeRef.current = node;
                            }
                          : undefined
                      }
                      className={cn(
                        "flex items-center justify-between gap-3 py-1 font-sans text-sm transition-colors",
                        isCategoryActive
                          ? "font-semibold text-neutral-950"
                          : "font-medium text-neutral-800 hover:text-neutral-950",
                      )}
                    >
                      <span className="flex min-w-0 items-center gap-1.5 truncate">
                        <span className="truncate">{group.category}</span>
                      </span>
                      <span className="shrink-0 font-mono text-[10px] text-neutral-500">
                        {group.items.length}
                      </span>
                    </SaveScrollLink>
                  ) : (
                    <div className="flex items-center justify-between gap-3 py-1 font-sans text-[13px] font-semibold text-neutral-800">
                      <span className="flex min-w-0 items-center gap-1.5 truncate">
                        <span className="truncate">{group.category}</span>
                      </span>
                      <span className="shrink-0 font-mono text-[10px] font-normal text-neutral-500">
                        {group.items.length}
                      </span>
                    </div>
                  )}

                  {/* Tree-like connector lines linking category to its components */}
                  <ul className="relative mt-1 ml-1.5 space-y-0.5 pl-4">
                    <span
                      aria-hidden
                      className="pointer-events-none absolute top-1 bottom-2.5 left-0 w-px bg-stone-300/80"
                    />
                    {group.items.map((item) => {
                      const isActive = activeSlug === item.slug;

                      return (
                        <li key={item.slug} className="relative">
                          <span
                            aria-hidden
                            className={cn(
                              "pointer-events-none absolute top-1/2 -left-4 h-px w-2.5 -translate-y-1/2 transition-colors",
                              isActive ? "bg-neutral-900" : "bg-stone-300/80",
                            )}
                          />
                          <SaveScrollLink
                            href={`${itemHrefPrefix}/${item.slug}`}
                            onClick={onNavigate}
                            ref={
                              isActive
                                ? (node) => {
                                    activeRef.current = node;
                                  }
                                : undefined
                            }
                            className={cn(
                              "relative flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1 font-sans text-[13px] leading-snug transition-colors",
                              isActive
                                ? "font-medium text-neutral-950"
                                : "text-neutral-600 hover:bg-stone-200/40 hover:text-neutral-950",
                            )}
                          >
                            {isActive ? (
                              <motion.span
                                layoutId="docs-sidebar-active-pill"
                                transition={
                                  prefersReducedMotion
                                    ? { duration: 0.01 }
                                    : ACTIVE_PILL_SPRING
                                }
                                aria-hidden
                                className="absolute inset-0 rounded-lg bg-stone-200/75"
                              />
                            ) : null}
                            <span className="relative z-10 truncate">
                              {item.title}
                            </span>
                            {item.isNew ? (
                              <ShowcaseNewBadge className="relative z-10 ml-auto" />
                            ) : null}
                          </SaveScrollLink>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="py-4 font-sans text-xs text-neutral-500">
            No component found
          </p>
        )}
      </nav>
    </div>
  );
}
