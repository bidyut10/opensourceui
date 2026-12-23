"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type SVGProps,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

/**
 * Pure borderless gooey liquid calibration:
 * At blur=6 and alpha threshold 12/26 (~0.46), two shapes fuse while gap < ~8.8px
 * and snap cleanly apart once gap exceeds ~9.4px. Settling at detachGap=14px
 * guarantees a crisp cut into two separate shapes after the bounce.
 */
const GOOEY = {
  blur: 6,
  matrix: "1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 26 -12",
  filterPad: 48,
  detachGap: 14,
  dropInset: 4,
} as const;

const SPRINGS = {
  /** Smoothly re-centers the whole assembly without horizontal wobble */
  center: { type: "spring" as const, stiffness: 300, damping: 28, mass: 0.85 },
  /** Elastic launch: stretches the liquid neck, snaps in two, bounces, and settles cleanly detached */
  barOpen: { type: "spring" as const, stiffness: 260, damping: 17, mass: 0.9 },
  /** Fast, clean retraction back into the circle where the two blobs fuse into one */
  barClose: {
    type: "spring" as const,
    stiffness: 420,
    damping: 32,
    mass: 0.78,
  },
  contentEnter: {
    duration: 0.2,
    delay: 0.1,
    ease: [0.22, 1, 0.36, 1] as const,
  },
  contentExit: { duration: 0.1, ease: [0.4, 0, 1, 1] as const },
};

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function CommandDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {/* Duotone corner loop fills */}
      <path
        d="M9 9H6.5A2.5 2.5 0 1 1 9 6.5V9ZM15 9V6.5A2.5 2.5 0 1 1 17.5 9H15ZM15 15H17.5A2.5 2.5 0 1 1 15 17.5V15ZM9 15V17.5A2.5 2.5 0 1 1 6.5 15H9Z"
        fill="currentColor"
        fillOpacity="0.18"
      />
      {/* Subtle secondary center fill */}
      <rect
        x="9"
        y="9"
        width="6"
        height="6"
        fill="currentColor"
        fillOpacity="0.06"
      />
      {/* Crisp continuous outline */}
      <path
        d="M9 9V6.5A2.5 2.5 0 1 0 6.5 9H17.5A2.5 2.5 0 1 0 15 6.5V17.5A2.5 2.5 0 1 0 17.5 15H6.5A2.5 2.5 0 1 0 9 17.5V9Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SearchDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <circle
        cx="9"
        cy="9"
        r="5.5"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.55"
      />
      <path
        d="M13.25 13.25L16.75 16.75"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ClearIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M4.75 4.75L11.25 11.25M11.25 4.75L4.75 11.25"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export type SpotlightBarProps = Readonly<
  {
    /** Controlled open state. */
    open?: boolean;
    /** Initial open state for uncontrolled usage (default: false). */
    defaultOpen?: boolean;
    /** Fires when open state changes. */
    onOpenChange?: (open: boolean) => void;
    /** Controlled search query value. */
    value?: string;
    /** Initial search query value (default: ""). */
    defaultValue?: string;
    /** Fires when the input value changes. */
    onValueChange?: (value: string) => void;
    /** Fires when the user presses Enter. */
    onSubmit?: (value: string) => void;
    /** Input placeholder text (default: "Search commands..."). */
    placeholder?: string;
    /** Diameter of the circular Command trigger in px (default: 48). */
    triggerSize?: number;
    /** Width of the detached search capsule in px (default: 276). */
    barWidth?: number;
    /** Enable global ⌘K / Ctrl+K shortcut to toggle the bar (default: true). */
    enableShortcut?: boolean;
    /** Accessible label for the Command trigger button. */
    triggerLabel?: string;
  } & Omit<ComponentPropsWithoutRef<"div">, "onSubmit">
>;

export const SpotlightBar = forwardRef<HTMLDivElement, SpotlightBarProps>(
  (
    {
      className,
      open: controlledOpen,
      defaultOpen = false,
      onOpenChange,
      value: controlledValue,
      defaultValue = "",
      onValueChange,
      onSubmit,
      placeholder = "Search commands...",
      triggerSize = 48,
      barWidth = 276,
      enableShortcut = true,
      triggerLabel = "Toggle spotlight search",
      ...props
    },
    forwardedRef,
  ) => {
    const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
    const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);

    const isOpenControlled = controlledOpen !== undefined;
    const isValueControlled = controlledValue !== undefined;

    const isOpen = isOpenControlled ? controlledOpen : uncontrolledOpen;
    const query = isValueControlled ? controlledValue : uncontrolledValue;

    const rootRef = useRef<HTMLDivElement | null>(null);
    const triggerRef = useRef<HTMLButtonElement | null>(null);
    const inputRef = useRef<HTMLInputElement | null>(null);

    const rawId = useId();
    const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
    const filterId = `spotlight-goo-${safeId}`;
    const inputId = `spotlight-input-${safeId}`;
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

    const setOpen = useCallback(
      (next: boolean) => {
        if (!isOpenControlled) setUncontrolledOpen(next);
        onOpenChange?.(next);
      },
      [isOpenControlled, onOpenChange],
    );

    const setQuery = useCallback(
      (next: string) => {
        if (!isValueControlled) setUncontrolledValue(next);
        onValueChange?.(next);
      },
      [isValueControlled, onValueChange],
    );

    useEffect(() => {
      if (!isOpen) return;
      const timer = setTimeout(() => {
        inputRef.current?.focus({ preventScroll: true });
      }, 90);
      return () => clearTimeout(timer);
    }, [isOpen]);

    useEffect(() => {
      if (!isOpen) return;

      const handlePointerDown = (event: PointerEvent) => {
        if (
          rootRef.current &&
          !rootRef.current.contains(event.target as Node)
        ) {
          setOpen(false);
        }
      };

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          setOpen(false);
          triggerRef.current?.focus({ preventScroll: true });
        }
      };

      document.addEventListener("pointerdown", handlePointerDown);
      document.addEventListener("keydown", handleKeyDown);
      return () => {
        document.removeEventListener("pointerdown", handlePointerDown);
        document.removeEventListener("keydown", handleKeyDown);
      };
    }, [isOpen, setOpen]);

    useEffect(() => {
      if (!enableShortcut) return;

      const handleShortcut = (event: KeyboardEvent) => {
        if (
          (event.metaKey || event.ctrlKey) &&
          event.key.toLowerCase() === "k"
        ) {
          event.preventDefault();
          setOpen(!isOpen);
        }
      };

      document.addEventListener("keydown", handleShortcut);
      return () => document.removeEventListener("keydown", handleShortcut);
    }, [enableShortcut, isOpen, setOpen]);

    const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      onSubmit?.(query);
    };

    const handleInputKeyDown = (
      event: ReactKeyboardEvent<HTMLInputElement>,
    ) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus({ preventScroll: true });
      }
    };

    const { blur, matrix, filterPad, detachGap, dropInset } = GOOEY;

    const totalOpenWidth = triggerSize + detachGap + barWidth;
    const centerShift = (totalOpenWidth - triggerSize) / 2;
    const closedDropSize = triggerSize - dropInset * 2;
    const openBarX = triggerSize + detachGap;
    const pillRadius = triggerSize / 2;

    const centerTransition = reducedMotion
      ? { duration: 0.14, ease: "easeOut" as const }
      : SPRINGS.center;

    const barTransition = reducedMotion
      ? { duration: 0.16, ease: "easeOut" as const }
      : isOpen
        ? SPRINGS.barOpen
        : SPRINGS.barClose;

    return (
      <div
        ref={setRootRef}
        data-slot="spotlight-bar"
        data-state={isOpen ? "open" : "closed"}
        style={{ width: triggerSize, height: triggerSize }}
        className={cx(
          "relative font-sans select-none",
          isOpen ? "z-30" : "z-10",
          className,
        )}
        {...props}
      >
        {/* Pure borderless SVG gooey filter (no stroke/border layer) */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute h-0 w-0 overflow-hidden"
        >
          <defs>
            <filter
              id={filterId}
              x="-15%"
              y="-40%"
              width="135%"
              height="180%"
              colorInterpolationFilters="sRGB"
            >
              <feGaussianBlur
                in="SourceGraphic"
                stdDeviation={blur}
                result="blur"
              />
              <feColorMatrix
                in="blur"
                mode="matrix"
                values={matrix}
                result="goo"
              />
            </filter>
          </defs>
        </svg>

        {/* Filtered Borderless Liquid Layer (z-10) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute z-10 [filter:drop-shadow(0_14px_30px_rgba(15,23,42,0.09))_drop-shadow(0_3px_8px_rgba(15,23,42,0.055))_drop-shadow(0_1px_2px_rgba(15,23,42,0.04))]"
          style={{
            top: -filterPad,
            left: -(centerShift + filterPad),
            width: totalOpenWidth + filterPad * 2,
            height: triggerSize + filterPad * 2,
          }}
        >
          <div
            className="relative h-full w-full"
            style={{
              filter: reducedMotion ? undefined : `url(#${filterId})`,
            }}
          >
            {/* Shared centering group keeps the relative snap distance exact on every frame */}
            <motion.div
              initial={false}
              animate={{ x: isOpen ? 0 : centerShift }}
              transition={centerTransition}
              style={{
                top: filterPad,
                left: filterPad,
                width: totalOpenWidth,
                height: triggerSize,
                willChange: "transform",
              }}
              className="absolute"
            >
              {/* Shape 1: Command Circle */}
              <div
                style={{
                  width: triggerSize,
                  height: triggerSize,
                  borderRadius: pillRadius,
                }}
                className="absolute top-0 left-0 bg-white"
              />

              {/* Shape 2: Emerging Search Capsule (stretches, bounces, snaps into two) */}
              <motion.div
                initial={false}
                animate={
                  isOpen
                    ? {
                        x: openBarX,
                        y: 0,
                        width: barWidth,
                        height: triggerSize,
                        borderRadius: pillRadius,
                      }
                    : {
                        x: dropInset,
                        y: dropInset,
                        width: closedDropSize,
                        height: closedDropSize,
                        borderRadius: closedDropSize / 2,
                      }
                }
                transition={barTransition}
                style={{ willChange: "transform, width, height" }}
                className="absolute top-0 left-0 bg-white"
              />
            </motion.div>
          </div>
        </div>

        {/* Crisp Unfiltered Interactive Layer (z-20) */}
        <motion.div
          initial={false}
          animate={{ x: isOpen ? -centerShift : 0 }}
          transition={centerTransition}
          style={{
            width: totalOpenWidth,
            height: triggerSize,
          }}
          className="pointer-events-none relative z-20"
        >
          {/* Command Circle Button */}
          <motion.button
            ref={triggerRef}
            type="button"
            onClick={() => setOpen(!isOpen)}
            aria-expanded={isOpen}
            aria-controls={inputId}
            aria-label={triggerLabel}
            whileTap={reducedMotion ? undefined : { scale: 0.94 }}
            transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
            style={{
              width: triggerSize,
              height: triggerSize,
              borderRadius: pillRadius,
            }}
            className="pointer-events-auto absolute top-0 left-0 flex cursor-pointer items-center justify-center text-neutral-800 transition-colors duration-150 outline-none hover:text-neutral-950 focus-visible:ring-2 focus-visible:ring-neutral-900/20 focus-visible:ring-offset-2"
          >
            <motion.span
              initial={false}
              animate={reducedMotion ? undefined : { rotate: isOpen ? 90 : 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center justify-center"
            >
              <CommandDuotoneIcon className="h-[20px] w-[20px]" />
            </motion.span>
          </motion.button>

          {/* Detached Search Input Overlay */}
          <motion.form
            role="search"
            onSubmit={handleFormSubmit}
            aria-hidden={!isOpen}
            initial={false}
            animate={
              isOpen
                ? { opacity: 1, x: 0 }
                : { opacity: 0, x: reducedMotion ? 0 : -18 }
            }
            transition={
              isOpen
                ? reducedMotion
                  ? { duration: 0.12 }
                  : SPRINGS.contentEnter
                : SPRINGS.contentExit
            }
            style={{
              top: 0,
              left: openBarX,
              width: barWidth,
              height: triggerSize,
              borderRadius: pillRadius,
              pointerEvents: isOpen ? "auto" : "none",
            }}
            className="absolute flex items-center gap-2.5 pr-3 pl-4"
          >
            <SearchDuotoneIcon className="h-[16px] w-[16px] shrink-0 text-neutral-400" />

            <input
              ref={inputRef}
              id={inputId}
              type="text"
              value={query}
              tabIndex={isOpen ? 0 : -1}
              placeholder={placeholder}
              autoComplete="off"
              spellCheck={false}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleInputKeyDown}
              className="min-w-0 flex-1 bg-transparent text-[13.5px] font-normal tracking-[-0.01em] text-neutral-900 outline-none placeholder:text-neutral-400"
            />

            <AnimatePresence mode="wait" initial={false}>
              {query.length > 0 ? (
                <motion.button
                  key="clear"
                  type="button"
                  aria-label="Clear search"
                  tabIndex={isOpen ? 0 : -1}
                  onClick={() => {
                    setQuery("");
                    inputRef.current?.focus({ preventScroll: true });
                  }}
                  initial={reducedMotion ? false : { opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reducedMotion ? undefined : { opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.14 }}
                  className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-neutral-400 transition-colors duration-150 hover:bg-neutral-100 hover:text-neutral-800 focus-visible:ring-2 focus-visible:ring-neutral-900/20 focus-visible:outline-none"
                >
                  <ClearIcon className="h-3.5 w-3.5" />
                </motion.button>
              ) : (
                <motion.span
                  key="esc"
                  aria-hidden="true"
                  initial={reducedMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={reducedMotion ? undefined : { opacity: 0 }}
                  transition={{ duration: 0.14 }}
                  className="shrink-0 pr-1 text-[11px] font-normal tracking-[0.01em] text-neutral-400"
                >
                  Esc
                </motion.span>
              )}
            </AnimatePresence>
          </motion.form>
        </motion.div>
      </div>
    );
  },
);

SpotlightBar.displayName = "SpotlightBar";
