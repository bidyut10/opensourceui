"use client";

import {
  startTransition,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";

import { AdSlot } from "@/app/_shared/ads/ad-slot";
import { cn } from "@/lib/cn";
import { Tooltip } from "@/app/_shared/tooltip";

import {
  DuotoneArrowUpIcon,
  DuotoneCheckIcon,
  DuotoneClearIcon,
  DuotoneFilterIcon,
  DuotoneSearchIcon,
  DuotoneSortAscIcon,
  DuotoneSortDescIcon,
} from "../shared/duotone-icons";
import { ComponentSquareCard } from "./component-square-card";

export type GridComponentItem = Readonly<{
  slug: string;
  title: string;
  category: string;
  preview: ReactNode;
  isNew: boolean;
  variant: "default" | "input" | "form";
  fullBleed: boolean;
  flushPreview: boolean;
  backdropImage?: string;
}>;

export type GridCategoryCount = Readonly<{
  category: string;
  count: number;
}>;

type SortDirection = "asc" | "desc";

type ComponentsGridBrowserProps = Readonly<{
  items: GridComponentItem[];
  categories: GridCategoryCount[];
}>;

const EASE_SMOOTH = [0.22, 1, 0.36, 1] as const;

const BAR_SPRING = {
  type: "spring",
  stiffness: 380,
  damping: 34,
  mass: 0.85,
} as const;

const INITIAL_RENDER_COUNT = 12;

/**
 * Borderless square-preview grid + transparent blurred sticky bottom bar
 * with auto-focused search, vertical animated multi-category dropdown, sort & clear.
 */
export function ComponentsGridBrowser({
  items,
  categories,
}: ComponentsGridBrowserProps) {
  const [query, setQuery] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [sortDir, setSortDir] = useState<SortDirection>("asc");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [renderAll, setRenderAll] = useState(false);

  const popoverRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Focus search input cleanly on first open without scrolling the page.
    searchInputRef.current?.focus({ preventScroll: true });

    const timer = window.setTimeout(() => {
      startTransition(() => {
        setRenderAll(true);
      });
    }, 180);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const container = document.querySelector<HTMLElement>("[data-docs-scroll]");
    if (!container) return;

    const onScroll = () => {
      setShowScrollTop(container.scrollTop > 240);
    };

    onScroll();
    container.addEventListener("scroll", onScroll, { passive: true });
    return () => container.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!isFilterOpen) return;

    const onPointerDown = (event: MouseEvent) => {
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

  const toggleCategory = (category: string) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((item) => item !== category)
        : [...prev, category],
    );
  };

  const clearFilters = () => {
    setQuery("");
    setSelectedCategories([]);
    setSortDir("asc");
    setIsFilterOpen(false);
  };

  const hasActiveFilter =
    query.trim().length > 0 ||
    selectedCategories.length > 0 ||
    sortDir !== "asc";

  const visibleItems = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    const filtered = items.filter((item) => {
      if (
        selectedCategories.length > 0 &&
        !selectedCategories.includes(item.category)
      ) {
        return false;
      }

      if (!normalized) return true;

      return (
        item.title.toLowerCase().includes(normalized) ||
        item.category.toLowerCase().includes(normalized) ||
        item.slug.toLowerCase().includes(normalized)
      );
    });

    return [...filtered].sort((a, b) => {
      if (sortDir === "asc" && a.isNew !== b.isNew) {
        return a.isNew ? -1 : 1;
      }
      return sortDir === "asc"
        ? a.title.localeCompare(b.title)
        : b.title.localeCompare(a.title);
    });
  }, [items, query, selectedCategories, sortDir]);

  const scrollToTop = () => {
    const container = document.querySelector<HTMLElement>("[data-docs-scroll]");
    container?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const renderedItems =
    renderAll || hasActiveFilter
      ? visibleItems
      : visibleItems.slice(0, INITIAL_RENDER_COUNT);

  const newItems = !hasActiveFilter
    ? renderedItems.filter((item) => item.isNew)
    : [];
  const otherItems = !hasActiveFilter
    ? renderedItems.filter((item) => !item.isNew)
    : renderedItems;

  return (
    <section id="components" className="mt-6 min-w-0 scroll-mt-8">
      {renderedItems.length > 0 ? (
        !hasActiveFilter && newItems.length > 0 ? (
          <div className="space-y-10">
            <div>
              <h2 className="ml-1 font-sans text-sm font-medium tracking-tight text-stone-500">
                Newly published
              </h2>
              <div className="mt-3 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {newItems.map((item) => (
                  <ComponentSquareCard
                    key={item.slug}
                    slug={item.slug}
                    title={item.title}
                    category={item.category}
                    preview={item.preview}
                    isNew={item.isNew}
                    variant={item.variant}
                    fullBleed={item.fullBleed}
                    flushPreview={item.flushPreview}
                    backdropImage={item.backdropImage}
                  />
                ))}
              </div>
            </div>

            {otherItems.length > 0 ? (
              <div>
                <div className="mb-8">
                  <AdSlot
                    label="Components · Mid Break 1"
                    variant="banner"
                    slotId="5157974124"
                  />
                </div>

                <h2 className="ml-1 font-sans text-sm font-medium tracking-tight text-stone-500">
                  More components
                </h2>
                <div className="mt-3 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {otherItems.map((item, idx) => (
                    <div key={item.slug} className="contents">
                      <ComponentSquareCard
                        slug={item.slug}
                        title={item.title}
                        category={item.category}
                        preview={item.preview}
                        isNew={item.isNew}
                        variant={item.variant}
                        fullBleed={item.fullBleed}
                        flushPreview={item.flushPreview}
                        backdropImage={item.backdropImage}
                      />
                      {(idx === 17 || idx === 41) &&
                      idx < otherItems.length - 1 ? (
                        <div className="col-span-full my-2">
                          <AdSlot
                            label={`Components · In-Grid ${idx === 17 ? "18" : "42"}`}
                            variant="banner"
                            slotId={idx === 17 ? "5157974124" : "2632203935"}
                          />
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {renderedItems.map((item) => (
              <ComponentSquareCard
                key={item.slug}
                slug={item.slug}
                title={item.title}
                category={item.category}
                preview={item.preview}
                isNew={item.isNew}
                variant={item.variant}
                fullBleed={item.fullBleed}
                flushPreview={item.flushPreview}
                backdropImage={item.backdropImage}
              />
            ))}
          </div>
        )
      ) : (
        <p className="py-12 font-sans text-sm text-neutral-500">
          No component found
        </p>
      )}

      {/* Sticky transparent blurred bottom bar */}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-3 pb-[env(safe-area-inset-bottom,0px)] md:px-6">
        <div
          ref={popoverRef}
          className="pointer-events-auto relative flex w-full max-w-2xl flex-col items-end"
        >
          <AnimatePresence>
            {isFilterOpen ? (
              <motion.div
                key="category-filter-popover"
                role="listbox"
                aria-label="Select categories"
                aria-multiselectable="true"
                initial={{ opacity: 0, y: 10, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.97 }}
                transition={{ duration: 0.2, ease: EASE_SMOOTH }}
                className="mb-2.5 max-h-64 w-64 scrollbar-none overflow-y-auto rounded-2xl bg-white/85 p-1.5 shadow-[0_18px_48px_-12px_rgba(0,0,0,0.18)] backdrop-blur-xl"
              >
                <div className="flex flex-col gap-0.5">
                  {categories.map((cat) => {
                    const isSelected = selectedCategories.includes(
                      cat.category,
                    );

                    return (
                      <button
                        key={cat.category}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => toggleCategory(cat.category)}
                        className={cn(
                          "group flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-left font-sans text-xs transition-colors",
                          isSelected
                            ? "bg-linear-to-b from-[#4F92FF] via-[#3982FE] to-[#256AE8] font-medium text-white shadow-[0_1px_2px_rgba(37,106,232,0.22)]"
                            : "text-neutral-700 hover:bg-neutral-100/90 hover:text-neutral-950",
                        )}
                      >
                        <span className="truncate">{cat.category}</span>
                        <span className="inline-flex shrink-0 items-center gap-1.5">
                          <span
                            className={cn(
                              "text-[11px] transition-colors",
                              isSelected
                                ? "text-white/80"
                                : "text-neutral-400 group-hover:text-neutral-600",
                            )}
                          >
                            {cat.count}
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
                  placeholder="Search components..."
                  aria-label="Search components"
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
                  selectedCategories.length > 0 || isFilterOpen
                    ? "bg-linear-to-b from-[#4F92FF] via-[#3982FE] to-[#256AE8] text-white shadow-[0_1px_2px_rgba(37,106,232,0.22)] inset-ring inset-ring-white/20"
                    : "bg-neutral-100/90 text-neutral-700 hover:bg-neutral-200/80 hover:text-neutral-950",
                )}
              >
                <DuotoneFilterIcon size={14} />
                <span>
                  {selectedCategories.length > 0
                    ? `Filter (${selectedCategories.length})`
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
    </section>
  );
}
