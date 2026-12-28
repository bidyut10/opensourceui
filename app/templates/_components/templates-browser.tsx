"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";

import {
  DEFAULT_TEMPLATE_ITEMS,
  type TemplateShowcaseItem,
} from "@/lib/templates/templates";
import {
  DuotoneArrowUpIcon,
  DuotoneCheckIcon,
  DuotoneClearIcon,
  DuotoneFilterIcon,
  DuotoneSearchIcon,
  DuotoneSortAscIcon,
  DuotoneSortDescIcon,
  HeroCursorUpRightIcon,
} from "@/app/(docs)/components/_components/shared/duotone-icons";
import { AdSlot } from "@/app/_shared/ads/ad-slot";
import { cn } from "@/lib/cn";
import { siteConfig } from "@/lib/site";
import { Tooltip } from "@/app/_shared/tooltip";

type SortDirection = "asc" | "desc";

type FilterOption = {
  id: string;
  label: string;
  count: number;
};

const EASE_SMOOTH = [0.22, 1, 0.36, 1] as const;

const BAR_SPRING = {
  type: "spring",
  stiffness: 380,
  damping: 34,
  mass: 0.85,
} as const;

function TemplatePreviewCanvas({
  item,
  eager = false,
}: Readonly<{ item: TemplateShowcaseItem; eager?: boolean }>) {
  if (item.imageSrc) {
    return (
      <div className="relative aspect-16/10 w-full overflow-hidden rounded-2xl bg-stone-100">
        <Image
          src={item.imageSrc}
          alt={item.imageAlt ?? item.title}
          fill
          loading={eager ? "eager" : "lazy"}
          sizes="(max-width: 768px) 100vw, 720px"
          className="object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.015]"
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative flex aspect-16/10 w-full items-end overflow-hidden rounded-2xl px-6 pt-8 md:px-10 md:pt-10",
        item.surfaceClassName,
      )}
    >
      <div className="flex h-full w-full flex-col rounded-t-2xl bg-white/95 p-2.5 pb-0 shadow-[0_12px_32px_-12px_rgba(24,24,27,0.12)]">
        <div className="flex h-7 items-center gap-2 px-2 pb-1.5">
          <div className="flex items-center gap-1" aria-hidden="true">
            <span className="size-2 rounded-full bg-stone-300/80" />
            <span className="size-2 rounded-full bg-stone-300/80" />
            <span className="size-2 rounded-full bg-stone-300/80" />
          </div>
          <div className="mx-auto flex h-5 w-48 items-center justify-center rounded-md bg-stone-100 px-2 font-mono text-[10px] text-stone-500">
            {item.previewUrl ?? "opensourceui.in"}
          </div>
        </div>
        <div className="flex flex-1 flex-col items-center justify-center rounded-t-xl bg-stone-50/70 px-6 text-center">
          <span className="rounded-full bg-white px-2.5 py-0.5 font-sans text-[11px] font-medium text-stone-500 shadow-2xs">
            Coming soon
          </span>
          <p className="mt-2 font-sans text-sm font-medium tracking-tight text-stone-800">
            {item.title}
          </p>
        </div>
      </div>
    </div>
  );
}

export function TemplatesBrowser() {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const [query, setQuery] = useState("");
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
  const [sortDir, setSortDir] = useState<SortDirection>("asc");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const filterOptions: FilterOption[] = useMemo(() => {
    const availableCount = DEFAULT_TEMPLATE_ITEMS.filter(
      (i) => i.status !== "coming-soon",
    ).length;
    const comingSoonCount = DEFAULT_TEMPLATE_ITEMS.filter(
      (i) => i.status === "coming-soon",
    ).length;

    return [
      { id: "available", label: "Available", count: availableCount },
      { id: "coming-soon", label: "Coming soon", count: comingSoonCount },
    ];
  }, []);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const onScroll = () => {
      setShowScrollTop(container.scrollTop > 200);
    };

    onScroll();
    container.addEventListener("scroll", onScroll, { passive: true });
    return () => container.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (!isFilterOpen) return;
      if (
        popoverRef.current &&
        !popoverRef.current.contains(event.target as Node)
      ) {
        setIsFilterOpen(false);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsFilterOpen(false);
      }
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isFilterOpen]);

  const toggleFilter = (id: string) => {
    setSelectedFilters((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const clearFilters = () => {
    setQuery("");
    setSelectedFilters([]);
    setSortDir("asc");
    setIsFilterOpen(false);
  };

  const scrollToTop = () => {
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const visibleItems = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    return DEFAULT_TEMPLATE_ITEMS.filter((item) => {
      if (selectedFilters.length > 0) {
        const status =
          item.status === "coming-soon" ? "coming-soon" : "available";
        if (!selectedFilters.includes(status)) return false;
      }

      if (!normalized) return true;
      return (
        item.title.toLowerCase().includes(normalized) ||
        item.description.toLowerCase().includes(normalized) ||
        (item.meta?.toLowerCase().includes(normalized) ?? false)
      );
    }).sort((a, b) => {
      const cmp = a.title.localeCompare(b.title);
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [query, selectedFilters, sortDir]);

  const hasActiveFilter = query.trim().length > 0 || selectedFilters.length > 0;

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Main scrollable single-column templates list */}
        <main
          ref={scrollContainerRef}
          id="main-content"
          data-docs-scroll
          className="scrollbar-hover data-docs-scroll min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-y-contain"
        >
          <div className="mx-auto w-full max-w-7xl px-4 pt-24 pb-24 md:px-6 md:pt-28">
            <h1 className="ml-1 font-sans text-2xl font-light tracking-tighter text-stone-900 md:text-3xl">
              All templates
            </h1>
            <p className="mt-1.5 ml-1 font-sans text-xs text-neutral-400">
              Last updated {siteConfig.lastUpdatedLabel}
            </p>
            <p className="mt-2 ml-1 max-w-lg font-sans text-sm leading-relaxed text-stone-500">
              Responsive website and landing page templates built with Next.js,
              Tailwind CSS, and Motion, ready to customize and launch.
            </p>

            <section id="templates" className="mt-6 min-w-0">
              {visibleItems.length > 0 ? (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  {visibleItems.map((item, index) => {
                    const isComingSoon = item.status === "coming-soon";
                    const targetHref =
                      !isComingSoon && item.href
                        ? `/templates/${item.id}`
                        : null;

                    return (
                      <article
                        key={item.id}
                        className={cn(
                          "group relative flex flex-col overflow-hidden rounded-3xl bg-stone-100/70 p-2 transition-colors",
                          targetHref && "cursor-pointer hover:bg-stone-100",
                        )}
                      >
                        <div className="flex flex-1 flex-col rounded-[18px] bg-white p-3 md:p-4">
                          <TemplatePreviewCanvas
                            item={item}
                            eager={index < 2}
                          />

                          <div className="flex items-center justify-between gap-4 px-2 pt-4 pb-1">
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <h2 className="font-sans text-lg font-medium tracking-tight text-stone-900">
                                  {targetHref ? (
                                    <Link
                                      href={targetHref}
                                      className="outline-none after:absolute after:inset-0"
                                    >
                                      {item.title}
                                    </Link>
                                  ) : (
                                    item.title
                                  )}
                                </h2>

                                {isComingSoon ? (
                                  <span className="rounded-full bg-stone-100 px-2.5 py-0.5 font-sans text-[11px] font-medium text-stone-500">
                                    Coming soon
                                  </span>
                                ) : null}
                              </div>

                              <p className="mt-1 truncate font-sans text-sm text-stone-500">
                                {item.description}
                              </p>
                            </div>

                            {targetHref ? (
                              <span
                                aria-hidden="true"
                                className="inline-flex shrink-0 items-center justify-center p-1 text-stone-400 transition-colors duration-200 group-hover:text-[#3982FE]"
                              >
                                <HeroCursorUpRightIcon
                                  size={18}
                                  className="transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                />
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <p className="py-12 font-sans text-sm text-neutral-500">
                  No template found
                </p>
              )}
            </section>

            <div className="mt-8">
              <AdSlot
                label="Templates · Bottom"
                variant="banner"
                slotId="2632203935"
              />
            </div>
          </div>
        </main>
      </div>

      {/* Sticky transparent blurred bottom bar matching /components */}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-3 pb-[env(safe-area-inset-bottom,0px)] md:px-6">
        <div
          ref={popoverRef}
          className="pointer-events-auto relative flex w-full max-w-2xl flex-col items-end"
        >
          <AnimatePresence>
            {isFilterOpen ? (
              <motion.div
                key="template-filter-popover"
                role="listbox"
                aria-label="Filter templates"
                aria-multiselectable="true"
                initial={{ opacity: 0, y: 10, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.97 }}
                transition={{ duration: 0.2, ease: EASE_SMOOTH }}
                className="mb-2.5 max-h-64 w-56 scrollbar-none overflow-y-auto rounded-2xl bg-white/85 p-1.5 shadow-[0_18px_48px_-12px_rgba(0,0,0,0.18)] backdrop-blur-xl"
              >
                <div className="flex flex-col gap-0.5">
                  {filterOptions.map((opt) => {
                    const isSelected = selectedFilters.includes(opt.id);

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => toggleFilter(opt.id)}
                        className={cn(
                          "group flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-left font-sans text-xs transition-colors",
                          isSelected
                            ? "bg-linear-to-b from-[#4F92FF] via-[#3982FE] to-[#256AE8] font-medium text-white shadow-[0_1px_2px_rgba(37,106,232,0.22)]"
                            : "text-neutral-700 hover:bg-neutral-100/90 hover:text-neutral-950",
                        )}
                      >
                        <span className="truncate">{opt.label}</span>
                        <span className="inline-flex shrink-0 items-center gap-1.5">
                          <span
                            className={cn(
                              "text-[11px] transition-colors",
                              isSelected
                                ? "text-white/80"
                                : "text-neutral-400 group-hover:text-neutral-600",
                            )}
                          >
                            {opt.count}
                          </span>
                          {isSelected ? <DuotoneCheckIcon size={13} /> : null}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>

          <LayoutGroup>
            <motion.div
              layout
              transition={BAR_SPRING}
              className="flex w-full items-center rounded-2xl bg-white/65 p-1.5 shadow-[0_12px_36px_-8px_rgba(0,0,0,0.14)] backdrop-blur-xl"
            >
              <motion.label
                layout
                transition={BAR_SPRING}
                className="group relative flex min-w-0 flex-1 items-center"
              >
                <DuotoneSearchIcon
                  size={15}
                  className="pointer-events-none absolute left-3 text-neutral-400 transition-colors group-focus-within:text-neutral-950 group-hover:text-neutral-700"
                />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search templates..."
                  aria-label="Search templates"
                  className="h-9 w-full rounded-xl bg-neutral-100/85 pr-8 pl-9 font-sans text-base text-neutral-900 placeholder:text-neutral-400 focus:bg-neutral-100 focus:outline-none md:text-sm"
                />
                <AnimatePresence initial={false}>
                  {query.length > 0 ? (
                    <motion.button
                      key="clear-search-input"
                      type="button"
                      initial={{ opacity: 0, scale: 0.85 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.85 }}
                      transition={{ duration: 0.15 }}
                      onClick={() => {
                        setQuery("");
                        searchInputRef.current?.focus({ preventScroll: true });
                      }}
                      aria-label="Clear search"
                      className="absolute right-2 inline-flex size-5 cursor-pointer items-center justify-center rounded-full text-neutral-500 transition-colors hover:text-neutral-900"
                    >
                      <DuotoneClearIcon size={14} />
                    </motion.button>
                  ) : null}
                </AnimatePresence>
              </motion.label>

              <motion.button
                layout="position"
                transition={BAR_SPRING}
                type="button"
                onClick={() => setIsFilterOpen((open) => !open)}
                aria-expanded={isFilterOpen}
                className={cn(
                  "ml-1.5 inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl px-3 font-sans text-xs font-medium transition-colors",
                  selectedFilters.length > 0 || isFilterOpen
                    ? "bg-linear-to-b from-[#4F92FF] via-[#3982FE] to-[#256AE8] text-white shadow-[0_1px_2px_rgba(37,106,232,0.22)] inset-ring inset-ring-white/20"
                    : "bg-neutral-100/90 text-neutral-700 hover:bg-neutral-200/80 hover:text-neutral-950",
                )}
              >
                <DuotoneFilterIcon size={14} />
                <span>
                  {selectedFilters.length > 0
                    ? `Filter (${selectedFilters.length})`
                    : "Filter"}
                </span>
              </motion.button>

              <motion.button
                layout="position"
                transition={BAR_SPRING}
                type="button"
                onClick={() =>
                  setSortDir((prev) => (prev === "asc" ? "desc" : "asc"))
                }
                aria-label={`Sort by name ${sortDir === "asc" ? "A to Z" : "Z to A"}`}
                className="ml-1.5 inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-neutral-100/90 px-3 font-sans text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-200/80 hover:text-neutral-950"
              >
                {sortDir === "asc" ? (
                  <>
                    <DuotoneSortAscIcon size={15} />
                    <span>A–Z</span>
                  </>
                ) : (
                  <>
                    <DuotoneSortDescIcon size={15} />
                    <span>Z–A</span>
                  </>
                )}
              </motion.button>

              <AnimatePresence initial={false} mode="popLayout">
                {hasActiveFilter ? (
                  <motion.div
                    key="clear-all-filters-wrap"
                    layout
                    initial={{ opacity: 0, scale: 0.86 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.86 }}
                    transition={BAR_SPRING}
                    className="ml-1.5 shrink-0"
                  >
                    <button
                      type="button"
                      onClick={clearFilters}
                      aria-label="Clear filter"
                      className="inline-flex h-9 cursor-pointer items-center justify-center gap-1 rounded-xl bg-linear-to-b from-[#4F92FF] via-[#3982FE] to-[#256AE8] px-3 font-sans text-xs font-medium whitespace-nowrap text-white shadow-[0_1px_2px_rgba(37,106,232,0.22)] inset-ring inset-ring-white/20 hover:from-[#5D9BFF] hover:via-[#4389FF] hover:to-[#2D72F0]"
                    >
                      <DuotoneClearIcon size={14} />
                      <span>Clear</span>
                    </button>
                  </motion.div>
                ) : null}

                {showScrollTop ? (
                  <motion.div
                    key="scroll-to-top-wrap"
                    layout
                    initial={{ opacity: 0, scale: 0.86 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.86 }}
                    transition={BAR_SPRING}
                    className="ml-1.5 shrink-0"
                  >
                    <Tooltip label="Scroll to top" side="top" align="end">
                      <button
                        type="button"
                        onClick={scrollToTop}
                        aria-label="Scroll to top"
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-neutral-100/90 text-neutral-700 transition-colors hover:bg-neutral-200/80 hover:text-neutral-950"
                      >
                        <DuotoneArrowUpIcon size={15} />
                      </button>
                    </Tooltip>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </motion.div>
          </LayoutGroup>
        </div>
      </div>
    </div>
  );
}
