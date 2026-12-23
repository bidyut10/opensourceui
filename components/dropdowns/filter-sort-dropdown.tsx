"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent as ReactKeyboardEvent,
  type SVGProps,
} from "react";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useReducedMotion,
  type Variants,
} from "motion/react";

import { cn } from "@/lib/cn";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const HOVER_SPRING = {
  type: "spring" as const,
  stiffness: 500,
  damping: 36,
  mass: 0.65,
};

const countVariants: Variants = {
  enter: (direction: number) => ({
    y: direction >= 0 ? 7 : -7,
    opacity: 0,
  }),
  center: {
    y: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    y: direction >= 0 ? -7 : 7,
    opacity: 0,
  }),
};

/* -------------------------------------------------------------------------- */
/* Inline Dual-Tone & Utility SVG Icons                                       */
/* -------------------------------------------------------------------------- */

function FilterSlidersDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M3 5.5H15M3 12.5H15"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      <circle
        cx="6.75"
        cy="5.5"
        r="2"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.45"
      />
      <circle
        cx="11.25"
        cy="12.5"
        r="2"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.45"
      />
    </svg>
  );
}

function ChevronDownIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M4.5 6.25L8 9.75L11.5 6.25"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function AnimatedCheckIcon({
  checked,
  reducedMotion,
  className,
}: {
  checked: boolean;
  reducedMotion: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <motion.path
        d="M3 7.35L5.65 10L11 4.35"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={false}
        animate={{
          pathLength: checked ? 1 : 0,
          opacity: checked ? 1 : 0,
        }}
        transition={{
          duration: reducedMotion ? 0 : checked ? 0.22 : 0.13,
          ease: EASE_OUT,
        }}
      />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Types & Defaults                                                           */
/* -------------------------------------------------------------------------- */

export type FilterOption = Readonly<{
  id: string;
  label: string;
  disabled?: boolean;
}>;

export type FilterSortDropdownProps = Readonly<
  {
    /** Label for the default reset tab shown first (default: "All"). */
    allLabel?: string;
    /** Inline filter tabs rendered right after "All" (default: 2 filters). */
    primaryFilters?: readonly FilterOption[];
    /** Additional filter options inside the "More" dropdown. */
    moreFilters?: readonly FilterOption[];
    /** Label for the dropdown trigger (default: "More"). */
    moreLabel?: string;
    /** Controlled array of selected filter IDs. Empty array means "All" is active. */
    value?: readonly string[];
    /** Initial selected filter IDs for uncontrolled usage (default: []). */
    defaultValue?: readonly string[];
    /** Dropdown alignment relative to the More trigger (default: "right"). */
    dropdownAlign?: "left" | "right";
    /** Fires whenever the active filter selection changes. */
    onValueChange?: (selectedIds: string[]) => void;
  } & Omit<ComponentPropsWithoutRef<"div">, "children">
>;

const DEFAULT_PRIMARY_FILTERS: readonly FilterOption[] = [
  { id: "active", label: "Active" },
  { id: "in-review", label: "In Review" },
];

const DEFAULT_MORE_FILTERS: readonly FilterOption[] = [
  { id: "priority", label: "High priority" },
  { id: "assigned", label: "Assigned to me" },
  { id: "drafts", label: "Drafts" },
  { id: "scheduled", label: "Scheduled" },
  { id: "archived", label: "Archived" },
];

/* -------------------------------------------------------------------------- */
/* FilterSortDropdown Component                                                       */
/* -------------------------------------------------------------------------- */

export const FilterSortDropdown = forwardRef<
  HTMLDivElement,
  FilterSortDropdownProps
>(
  (
    {
      className,
      allLabel = "All",
      primaryFilters = DEFAULT_PRIMARY_FILTERS,
      moreFilters = DEFAULT_MORE_FILTERS,
      moreLabel = "More",
      value: controlledValue,
      defaultValue = [],
      dropdownAlign = "right",
      onValueChange,
      ...props
    },
    forwardedRef,
  ) => {
    const [uncontrolledValue, setUncontrolledValue] = useState<string[]>(() => [
      ...defaultValue,
    ]);
    const [open, setOpen] = useState(false);
    const [hoveredBarId, setHoveredBarId] = useState<string | null>(null);
    const [hoveredMenuId, setHoveredMenuId] = useState<string | null>(null);

    const isControlled = controlledValue !== undefined;
    const selectedIds = isControlled ? controlledValue : uncontrolledValue;

    const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
    const isAllActive = selectedSet.size === 0;

    const moreSelectedCount = useMemo(
      () => moreFilters.filter((f) => selectedSet.has(f.id)).length,
      [moreFilters, selectedSet],
    );

    const [countTracker, setCountTracker] = useState({
      prev: moreSelectedCount,
      direction: 1,
    });

    if (moreSelectedCount !== countTracker.prev) {
      setCountTracker({
        prev: moreSelectedCount,
        direction: moreSelectedCount > countTracker.prev ? 1 : -1,
      });
    }

    const rootRef = useRef<HTMLDivElement | null>(null);
    const moreTriggerRef = useRef<HTMLButtonElement | null>(null);
    const menuRef = useRef<HTMLDivElement | null>(null);

    const rawId = useId();
    const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
    const menuId = `filter-menu-list-${safeId}`;
    const barHoverId = `filter-bar-hover-${safeId}`;
    const menuHoverId = `filter-row-hover-${safeId}`;
    const reducedMotion = Boolean(useReducedMotion());

    const setRootRef = useCallback(
      (node: HTMLDivElement | null) => {
        rootRef.current = node;
        if (typeof forwardedRef === "function") {
          forwardedRef(node);
        } else if (forwardedRef) {
          forwardedRef.current = node;
        }
      },
      [forwardedRef],
    );

    const commitSelection = useCallback(
      (next: string[]) => {
        const unique = Array.from(new Set(next));
        if (!isControlled) {
          setUncontrolledValue(unique);
        }
        onValueChange?.(unique);
      },
      [isControlled, onValueChange],
    );

    const toggleFilter = useCallback(
      (id: string) => {
        if (selectedSet.has(id)) {
          commitSelection(selectedIds.filter((item) => item !== id));
        } else {
          commitSelection([...selectedIds, id]);
        }
      },
      [commitSelection, selectedIds, selectedSet],
    );

    const selectAll = useCallback(() => {
      if (selectedIds.length === 0) return;
      commitSelection([]);
    }, [commitSelection, selectedIds.length]);

    // Click-outside & Escape handling
    useEffect(() => {
      if (!open) return;

      const handlePointerDown = (event: PointerEvent) => {
        if (!rootRef.current?.contains(event.target as Node)) {
          setOpen(false);
          setHoveredMenuId(null);
        }
      };

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          setOpen(false);
          setHoveredMenuId(null);
          moreTriggerRef.current?.focus({ preventScroll: true });
        }
      };

      document.addEventListener("pointerdown", handlePointerDown);
      document.addEventListener("keydown", handleKeyDown);
      return () => {
        document.removeEventListener("pointerdown", handlePointerDown);
        document.removeEventListener("keydown", handleKeyDown);
      };
    }, [open]);

    const focusMenuItem = useCallback((index: number) => {
      const rows = menuRef.current?.querySelectorAll<HTMLButtonElement>(
        '[role="menuitemcheckbox"]:not(:disabled)',
      );
      if (!rows?.length) return;
      const safeIdx = (index + rows.length) % rows.length;
      rows[safeIdx]?.focus();
    }, []);

    const handleTriggerKeyDown = (
      event: ReactKeyboardEvent<HTMLButtonElement>,
    ) => {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        if (!open) {
          setOpen(true);
          requestAnimationFrame(() => {
            focusMenuItem(event.key === "ArrowUp" ? -1 : 0);
          });
        } else {
          focusMenuItem(event.key === "ArrowUp" ? -1 : 0);
        }
      }
    };

    const handleMenuKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
      const rows = Array.from(
        menuRef.current?.querySelectorAll<HTMLButtonElement>(
          '[role="menuitemcheckbox"]:not(:disabled)',
        ) ?? [],
      );
      if (!rows.length) return;

      const idx = rows.indexOf(document.activeElement as HTMLButtonElement);

      if (event.key === "ArrowDown") {
        event.preventDefault();
        rows[(idx + 1) % rows.length]?.focus();
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        rows[(idx - 1 + rows.length) % rows.length]?.focus();
      } else if (event.key === "Home") {
        event.preventDefault();
        rows[0]?.focus();
      } else if (event.key === "End") {
        event.preventDefault();
        rows[rows.length - 1]?.focus();
      } else if (event.key === "Tab") {
        setOpen(false);
        setHoveredMenuId(null);
      }
    };

    const activeTileClass =
      "pointer-events-none absolute inset-0 rounded-[10px] bg-white shadow-[0_2px_7px_-1px_rgba(15,23,42,0.09),0_1px_2px_rgba(15,23,42,0.04),inset_0_1px_0_rgba(255,255,255,0.95)]";

    return (
      <div
        ref={setRootRef}
        data-slot="filter-menu"
        className={cn(
          "relative inline-flex items-center font-sans select-none",
          className,
        )}
        {...props}
      >
        <LayoutGroup id={`filter-bar-group-${safeId}`}>
          {/* Borderless Tonal Filter Bar */}
          <div
            role="toolbar"
            aria-label="Filter items"
            onMouseLeave={() => setHoveredBarId(null)}
            className="inline-flex h-[42px] items-center gap-0.5 rounded-[14px] bg-[#F3F2EE] p-1 shadow-[inset_0_1px_2px_rgba(15,23,42,0.055),0_1px_0_rgba(255,255,255,0.95)]"
          >
            {/* 1. All Tab */}
            <button
              type="button"
              aria-pressed={isAllActive}
              onClick={selectAll}
              onMouseEnter={() => setHoveredBarId("__all__")}
              onFocus={() => setHoveredBarId("__all__")}
              className={cn(
                "relative flex h-[34px] cursor-pointer items-center justify-center rounded-[10px] px-3.5 text-[13px] tracking-[-0.01em] transition-colors duration-150 outline-none",
                "focus-visible:ring-2 focus-visible:ring-neutral-900/20 focus-visible:ring-offset-1 active:translate-y-[0.5px]",
                isAllActive
                  ? "font-medium text-neutral-950"
                  : "font-normal text-neutral-600 hover:text-neutral-950",
              )}
            >
              <AnimatePresence initial={false}>
                {isAllActive && (
                  <motion.span
                    key="all-active-bg"
                    aria-hidden="true"
                    initial={reducedMotion ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={reducedMotion ? undefined : { opacity: 0 }}
                    transition={{ duration: 0.18, ease: EASE_OUT }}
                    className={activeTileClass}
                  />
                )}
              </AnimatePresence>

              {hoveredBarId === "__all__" && !isAllActive && (
                <motion.span
                  layoutId={barHoverId}
                  aria-hidden="true"
                  transition={reducedMotion ? { duration: 0.08 } : HOVER_SPRING}
                  className="pointer-events-none absolute inset-0 rounded-[10px] bg-black/[0.04]"
                />
              )}

              <span className="relative z-10 whitespace-nowrap">
                {allLabel}
              </span>
            </button>

            {/* 2. Primary Inline Filters (Click to Select, Click Again to Untick) */}
            {primaryFilters.map((filter) => {
              const active = selectedSet.has(filter.id);
              const isHovered = hoveredBarId === filter.id;

              return (
                <button
                  key={filter.id}
                  type="button"
                  disabled={filter.disabled}
                  aria-pressed={active}
                  onClick={() => !filter.disabled && toggleFilter(filter.id)}
                  onMouseEnter={() =>
                    !filter.disabled && setHoveredBarId(filter.id)
                  }
                  onFocus={() => !filter.disabled && setHoveredBarId(filter.id)}
                  className={cn(
                    "relative flex h-[34px] cursor-pointer items-center justify-center rounded-[10px] px-3 text-[13px] tracking-[-0.01em] transition-colors duration-150 outline-none",
                    "focus-visible:ring-2 focus-visible:ring-neutral-900/20 focus-visible:ring-offset-1 active:translate-y-[0.5px]",
                    "disabled:pointer-events-none disabled:opacity-40",
                    active
                      ? "font-medium text-neutral-950"
                      : "font-normal text-neutral-600 hover:text-neutral-950",
                  )}
                >
                  <AnimatePresence initial={false}>
                    {active && (
                      <motion.span
                        key={`${filter.id}-active-bg`}
                        aria-hidden="true"
                        initial={reducedMotion ? false : { opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={reducedMotion ? undefined : { opacity: 0 }}
                        transition={{ duration: 0.18, ease: EASE_OUT }}
                        className={activeTileClass}
                      />
                    )}
                  </AnimatePresence>

                  {isHovered && !active && (
                    <motion.span
                      layoutId={barHoverId}
                      aria-hidden="true"
                      transition={
                        reducedMotion ? { duration: 0.08 } : HOVER_SPRING
                      }
                      className="pointer-events-none absolute inset-0 rounded-[10px] bg-black/[0.04]"
                    />
                  )}

                  <span className="relative z-10 flex items-center whitespace-nowrap">
                    <motion.span
                      initial={false}
                      animate={{
                        width: active ? 17 : 0,
                        opacity: active ? 1 : 0,
                      }}
                      transition={{
                        duration: reducedMotion ? 0 : 0.22,
                        ease: EASE_OUT,
                      }}
                      className="inline-flex shrink-0 items-center overflow-hidden"
                    >
                      <AnimatedCheckIcon
                        checked={active}
                        reducedMotion={reducedMotion}
                        className="h-3.5 w-3.5 text-neutral-900"
                      />
                    </motion.span>
                    <span>{filter.label}</span>
                  </span>
                </button>
              );
            })}

            {/* 3. More Filters Dropdown */}
            {moreFilters.length > 0 && (
              <div className="relative flex items-center">
                <span
                  aria-hidden="true"
                  className="mx-1 h-4 w-px rounded-full bg-neutral-900/[0.08]"
                />

                <button
                  ref={moreTriggerRef}
                  type="button"
                  aria-expanded={open}
                  aria-haspopup="menu"
                  aria-controls={menuId}
                  onClick={() => setOpen((prev) => !prev)}
                  onKeyDown={handleTriggerKeyDown}
                  onMouseEnter={() => setHoveredBarId("__more__")}
                  onFocus={() => setHoveredBarId("__more__")}
                  className={cn(
                    "relative flex h-[34px] cursor-pointer items-center gap-1.5 rounded-[10px] px-3 text-[13px] tracking-[-0.01em] transition-colors duration-150 outline-none",
                    "focus-visible:ring-2 focus-visible:ring-neutral-900/20 focus-visible:ring-offset-1 active:translate-y-[0.5px]",
                    open || moreSelectedCount > 0
                      ? "font-medium text-neutral-950"
                      : "font-normal text-neutral-600 hover:text-neutral-950",
                  )}
                >
                  <AnimatePresence initial={false}>
                    {(open || moreSelectedCount > 0) && (
                      <motion.span
                        key="more-active-bg"
                        aria-hidden="true"
                        initial={reducedMotion ? false : { opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={reducedMotion ? undefined : { opacity: 0 }}
                        transition={{ duration: 0.18, ease: EASE_OUT }}
                        className={activeTileClass}
                      />
                    )}
                  </AnimatePresence>

                  {hoveredBarId === "__more__" &&
                    !open &&
                    moreSelectedCount === 0 && (
                      <motion.span
                        layoutId={barHoverId}
                        aria-hidden="true"
                        transition={
                          reducedMotion ? { duration: 0.08 } : HOVER_SPRING
                        }
                        className="pointer-events-none absolute inset-0 rounded-[10px] bg-black/[0.04]"
                      />
                    )}

                  <span className="relative z-10 flex items-center gap-1.5 whitespace-nowrap">
                    <FilterSlidersDuotoneIcon
                      className={cn(
                        "h-3.5 w-3.5 transition-colors duration-150",
                        open || moreSelectedCount > 0
                          ? "text-neutral-900"
                          : "text-neutral-500",
                      )}
                    />
                    <span>{moreLabel}</span>

                    {/* Smoothly expanding rolling count (plain muted text, zero badges) */}
                    <motion.span
                      initial={false}
                      animate={{
                        width: moreSelectedCount > 0 ? "auto" : 0,
                        opacity: moreSelectedCount > 0 ? 1 : 0,
                      }}
                      transition={{
                        duration: reducedMotion ? 0 : 0.2,
                        ease: EASE_OUT,
                      }}
                      className="inline-flex items-center overflow-hidden text-[12px] font-normal text-neutral-400 tabular-nums"
                    >
                      <span className="inline-flex items-center pl-0.5">
                        <span aria-hidden="true" className="mr-1">
                          ·
                        </span>
                        <span className="relative inline-flex h-[1.2em] min-w-[0.75em] items-center justify-center overflow-hidden">
                          <AnimatePresence
                            mode="popLayout"
                            initial={false}
                            custom={countTracker.direction}
                          >
                            <motion.span
                              key={moreSelectedCount}
                              custom={countTracker.direction}
                              variants={countVariants}
                              initial={reducedMotion ? false : "enter"}
                              animate="center"
                              exit={reducedMotion ? undefined : "exit"}
                              transition={{
                                duration: reducedMotion ? 0 : 0.18,
                                ease: EASE_OUT,
                              }}
                              className="inline-block leading-none"
                            >
                              {moreSelectedCount}
                            </motion.span>
                          </AnimatePresence>
                        </span>
                      </span>
                    </motion.span>

                    <ChevronDownIcon
                      className={cn(
                        "h-3.5 w-3.5 text-neutral-400 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
                        open && "rotate-180 text-neutral-700",
                      )}
                    />
                  </span>
                </button>

                {/* Borderless Floating Dropdown — Pure Option Rows Only */}
                <AnimatePresence>
                  {open && (
                    <motion.div
                      ref={menuRef}
                      id={menuId}
                      role="menu"
                      aria-label="More filters"
                      onKeyDown={handleMenuKeyDown}
                      onMouseLeave={() => setHoveredMenuId(null)}
                      initial={
                        reducedMotion
                          ? { opacity: 1 }
                          : {
                              opacity: 0,
                              y: -6,
                              filter: "blur(3px)",
                            }
                      }
                      animate={{
                        opacity: 1,
                        y: 0,
                        filter: "blur(0px)",
                      }}
                      exit={
                        reducedMotion
                          ? { opacity: 0 }
                          : {
                              opacity: 0,
                              y: -4,
                              filter: "blur(2px)",
                            }
                      }
                      transition={{
                        duration: reducedMotion ? 0.1 : 0.18,
                        ease: EASE_OUT,
                      }}
                      className={cn(
                        "absolute top-[calc(100%+10px)] z-50 w-52 overflow-hidden rounded-[15px] bg-white p-1.5",
                        "shadow-[0_22px_50px_-14px_rgba(15,23,42,0.14),0_6px_18px_-4px_rgba(15,23,42,0.06),0_1px_3px_rgba(15,23,42,0.04)]",
                        dropdownAlign === "right" ? "right-0" : "left-0",
                      )}
                    >
                      <div className="flex flex-col gap-0.5">
                        {moreFilters.map((option) => {
                          const checked = selectedSet.has(option.id);
                          const isHovered = hoveredMenuId === option.id;

                          return (
                            <button
                              key={option.id}
                              type="button"
                              role="menuitemcheckbox"
                              disabled={option.disabled}
                              aria-checked={checked}
                              onClick={() =>
                                !option.disabled && toggleFilter(option.id)
                              }
                              onMouseEnter={() =>
                                !option.disabled && setHoveredMenuId(option.id)
                              }
                              onFocus={() =>
                                !option.disabled && setHoveredMenuId(option.id)
                              }
                              className={cn(
                                "relative flex h-[34px] w-full cursor-pointer items-center justify-between gap-3 rounded-[9px] px-2.5 text-left text-[13px] tracking-[-0.01em] transition-colors duration-150 outline-none",
                                "disabled:pointer-events-none disabled:opacity-35",
                                checked
                                  ? "font-medium text-neutral-950"
                                  : isHovered
                                    ? "font-normal text-neutral-950"
                                    : "font-normal text-neutral-600",
                              )}
                            >
                              {isHovered && (
                                <motion.span
                                  layoutId={menuHoverId}
                                  aria-hidden="true"
                                  transition={
                                    reducedMotion
                                      ? { duration: 0.08 }
                                      : HOVER_SPRING
                                  }
                                  className="pointer-events-none absolute inset-0 rounded-[9px] bg-neutral-900/[0.05]"
                                />
                              )}

                              <span className="relative z-10 truncate">
                                {option.label}
                              </span>

                              {/* Clean animated check stroke — no boxy checkbox */}
                              <AnimatedCheckIcon
                                checked={checked}
                                reducedMotion={reducedMotion}
                                className="relative z-10 h-3.5 w-3.5 shrink-0 text-neutral-900"
                              />
                            </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>
        </LayoutGroup>
      </div>
    );
  },
);

FilterSortDropdown.displayName = "FilterSortDropdown";
