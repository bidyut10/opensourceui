"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/cn";

/**
 * Pure borderless gooey liquid calibration:
 * At blur=6 and alpha threshold 12/26 (~0.46), the bell trigger and inbox panel
 * stretch along a smooth molten bridge, then pinch cleanly into two separate
 * borderless white surfaces at detachGap=12px.
 */
const GOOEY = {
  blur: 6,
  matrix: "1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 26 -12",
  filterPad: 48,
  triggerSize: 44,
  detachGap: 12,
  dropInset: 4,
  rawPanelRadius: 12,
  visualPanelRadius: 16,
} as const;

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const SPRINGS = {
  detachOpen: {
    type: "spring" as const,
    stiffness: 295,
    damping: 21,
    mass: 0.88,
  },
  detachClose: {
    type: "spring" as const,
    stiffness: 430,
    damping: 33,
    mass: 0.78,
  },
  hoverPill: {
    type: "spring" as const,
    stiffness: 480,
    damping: 35,
    mass: 0.68,
  },
  contentEnter: {
    duration: 0.18,
    delay: 0.04,
    ease: EASE_OUT,
  },
  contentExit: {
    duration: 0.1,
    ease: [0.4, 0, 1, 1] as const,
  },
};

/* -------------------------------------------------------------------------- */
/* Solid (Unread) <-> Dual-Tone Black & Grey (Read) Inline SVG Icons          */
/* -------------------------------------------------------------------------- */

function BellStateIcon({
  hasUnread,
  className,
}: {
  hasUnread: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {/* Top crown & bottom clapper — solid single color when unread, black half when read */}
      <path
        d="M8.9 2.9C8.9 2.29 9.39 1.8 10 1.8C10.61 1.8 11.1 2.29 11.1 2.9V3.85H8.9V2.9Z"
        fill="#171717"
      />
      <path
        d="M7.85 15.85H12.15C11.82 16.95 10.98 17.75 10 17.75C9.02 17.75 8.18 16.95 7.85 15.85Z"
        fill="#171717"
      />

      {/* Bell body — solid #171717 single-color fill when unread, soft grey #A3A3A3 when all read */}
      <path
        d="M4.6 8.6C4.6 5.62 7.02 3.2 10 3.2C12.98 3.2 15.4 5.62 15.4 8.6V11.35C15.4 11.98 15.65 12.58 16.1 13.02L16.72 13.64C17.24 14.16 16.87 15.05 16.14 15.05H3.86C3.13 15.05 2.76 14.16 3.28 13.64L3.9 13.02C4.35 12.58 4.6 11.98 4.6 11.35V8.6Z"
        fill={hasUnread ? "#171717" : "#A3A3A3"}
        className="transition-[fill] duration-300 ease-out"
      />
    </svg>
  );
}

function CommentStateIcon({
  solid,
  className,
}: {
  solid: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path
        d="M3.75 5.75C3.75 4.23 4.98 3 6.5 3H13.5C15.02 3 16.25 4.23 16.25 5.75V11.15C16.25 12.67 15.02 13.9 13.5 13.9H9.05L5.88 16.38C5.34 16.8 4.55 16.41 4.55 15.72V13.78C4.05 13.27 3.75 12.57 3.75 11.8V5.75Z"
        fill={solid ? "currentColor" : "#B3B3B3"}
        className="transition-[fill] duration-300 ease-out"
      />
      <path
        d="M7.25 7.4H12.75M7.25 10.1H10.85"
        stroke={solid ? "#FFFFFF" : "#171717"}
        strokeWidth="1.55"
        strokeLinecap="round"
        className="transition-[stroke] duration-300 ease-out"
      />
    </svg>
  );
}

function DeployStateIcon({
  solid,
  className,
}: {
  solid: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <circle
        cx="10"
        cy="10"
        r="7"
        fill={solid ? "currentColor" : "#B3B3B3"}
        className="transition-[fill] duration-300 ease-out"
      />
      <path
        d="M7 10.2L9.05 12.25L13.25 7.9"
        stroke={solid ? "#FFFFFF" : "#171717"}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="transition-[stroke] duration-300 ease-out"
      />
    </svg>
  );
}

function InviteStateIcon({
  solid,
  className,
}: {
  solid: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <circle
        cx="8.4"
        cy="6.6"
        r="3.1"
        fill={solid ? "currentColor" : "#171717"}
        className="transition-[fill] duration-300 ease-out"
      />
      <path
        d="M3.25 15.65C3.25 13.05 5.55 11.2 8.4 11.2C11.25 11.2 13.55 13.05 13.55 15.65C13.55 16.12 13.17 16.5 12.7 16.5H4.1C3.63 16.5 3.25 16.12 3.25 15.65Z"
        fill={solid ? "currentColor" : "#B3B3B3"}
        className="transition-[fill] duration-300 ease-out"
      />
      <path
        d="M15.1 7.25V11.35M13.05 9.3H17.15"
        stroke={solid ? "currentColor" : "#171717"}
        strokeWidth="1.65"
        strokeLinecap="round"
        className="transition-[stroke] duration-300 ease-out"
      />
    </svg>
  );
}

function SparkStateIcon({
  solid,
  className,
}: {
  solid: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path
        d="M10 2.75L11.85 7.95L17.05 9.8L11.85 11.65L10 16.85L8.15 11.65L2.95 9.8L8.15 7.95L10 2.75Z"
        fill={solid ? "currentColor" : "#B3B3B3"}
        className="transition-[fill] duration-300 ease-out"
      />
      <circle
        cx="10"
        cy="9.8"
        r="1.75"
        fill={solid ? "#FFFFFF" : "#171717"}
        className="transition-[fill] duration-300 ease-out"
      />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Types, Tones & Defaults                                                    */
/* -------------------------------------------------------------------------- */

export type NotificationTone = "sky" | "emerald" | "violet" | "amber" | "rose";

export type NotificationItem = Readonly<{
  id: string;
  title: string;
  body: string;
  time: string;
  unread?: boolean;
  tone?: NotificationTone;
  icon?: ReactNode | ((state: { unread: boolean }) => ReactNode);
}>;

export type NotificationDropdownProps = Readonly<
  {
    triggerAriaLabel?: string;
    menuAriaLabel?: string;
    headerTitle?: string;
    markAllLabel?: string;
    emptyLabel?: string;
    align?: "left" | "center" | "right";
    panelWidth?: number;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    notifications?: readonly NotificationItem[];
    onNotificationClick?: (item: NotificationItem) => void;
    onMarkAllRead?: () => void;
  } & ComponentPropsWithoutRef<"div">
>;

const UNREAD_TONE_STYLES: Record<
  NotificationTone,
  { surface: string; icon: string; dot: string }
> = {
  sky: {
    surface: "bg-sky-500/[0.11]",
    icon: "text-sky-500",
    dot: "bg-sky-500",
  },
  emerald: {
    surface: "bg-emerald-500/[0.11]",
    icon: "text-emerald-500",
    dot: "bg-emerald-500",
  },
  violet: {
    surface: "bg-violet-500/[0.11]",
    icon: "text-violet-500",
    dot: "bg-violet-500",
  },
  amber: {
    surface: "bg-amber-500/[0.12]",
    icon: "text-amber-500",
    dot: "bg-amber-500",
  },
  rose: {
    surface: "bg-rose-500/[0.11]",
    icon: "text-rose-500",
    dot: "bg-rose-500",
  },
};

const defaultNotifications: readonly NotificationItem[] = [
  {
    id: "comment",
    title: "New comment",
    body: "Sarah replied on your post",
    time: "2m",
    unread: true,
    tone: "sky",
    icon: ({ unread }) => (
      <CommentStateIcon solid={unread} className="h-[17px] w-[17px]" />
    ),
  },
  {
    id: "deploy",
    title: "Deploy succeeded",
    body: "Production build finished",
    time: "1h",
    unread: true,
    tone: "emerald",
    icon: ({ unread }) => (
      <DeployStateIcon solid={unread} className="h-[17px] w-[17px]" />
    ),
  },
  {
    id: "invite",
    title: "Invite accepted",
    body: "Alex joined your workspace",
    time: "1d",
    unread: false,
    tone: "violet",
    icon: ({ unread }) => (
      <InviteStateIcon solid={unread} className="h-[17px] w-[17px]" />
    ),
  },
];

function resolveFallbackIcon(
  id: string,
  unread: boolean,
): { tone: NotificationTone; icon: ReactNode } {
  if (
    id.includes("comment") ||
    id.includes("reply") ||
    id.includes("message")
  ) {
    return {
      tone: "sky",
      icon: <CommentStateIcon solid={unread} className="h-[17px] w-[17px]" />,
    };
  }
  if (id.includes("deploy") || id.includes("build") || id.includes("done")) {
    return {
      tone: "emerald",
      icon: <DeployStateIcon solid={unread} className="h-[17px] w-[17px]" />,
    };
  }
  if (id.includes("invite") || id.includes("join") || id.includes("member")) {
    return {
      tone: "violet",
      icon: <InviteStateIcon solid={unread} className="h-[17px] w-[17px]" />,
    };
  }
  return {
    tone: "amber",
    icon: <SparkStateIcon solid={unread} className="h-[17px] w-[17px]" />,
  };
}

/* -------------------------------------------------------------------------- */
/* NotificationDropdown Component                                             */
/* -------------------------------------------------------------------------- */

export const NotificationDropdown = forwardRef<
  HTMLDivElement,
  NotificationDropdownProps
>(
  (
    {
      triggerAriaLabel = "Notifications",
      menuAriaLabel = "Notification list",
      headerTitle = "Inbox",
      markAllLabel = "Mark all read",
      emptyLabel = "All caught up",
      align = "right",
      panelWidth = 296,
      open: controlledOpen,
      onOpenChange,
      notifications = defaultNotifications,
      onNotificationClick,
      onMarkAllRead,
      className,
      ...props
    },
    forwardedRef,
  ) => {
    const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
    const [activeId, setActiveId] = useState<string | null>(null);
    const [locallyReadIds, setLocallyReadIds] = useState<ReadonlySet<string>>(
      () => new Set(),
    );
    const [panelHeight, setPanelHeight] = useState(236);

    const isControlled = controlledOpen !== undefined;
    const isOpen = isControlled ? controlledOpen : uncontrolledOpen;

    const rootRef = useRef<HTMLDivElement | null>(null);
    const triggerRef = useRef<HTMLButtonElement | null>(null);
    const contentRef = useRef<HTMLDivElement | null>(null);

    const rawId = useId();
    const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
    const filterId = `notif-goo-${safeId}`;
    const menuId = `notif-panel-${safeId}`;
    const pillLayoutId = `notif-pill-${safeId}`;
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
        if (!next) setActiveId(null);
        if (!isControlled) setUncontrolledOpen(next);
        onOpenChange?.(next);
      },
      [isControlled, onOpenChange],
    );

    const resolvedItems = useMemo(
      () =>
        notifications.map((item) => ({
          ...item,
          isUnread: Boolean(item.unread) && !locallyReadIds.has(item.id),
        })),
      [locallyReadIds, notifications],
    );

    const unreadCount = useMemo(
      () => resolvedItems.filter((item) => item.isUnread).length,
      [resolvedItems],
    );

    // Measure panel height dynamically so the liquid blob adapts cleanly to item count
    useLayoutEffect(() => {
      const contentEl = contentRef.current;
      if (!contentEl) return;

      const measure = () => {
        const nextHeight = contentEl.offsetHeight;
        if (nextHeight > 0) {
          setPanelHeight((prev) => (prev === nextHeight ? prev : nextHeight));
        }
      };

      measure();
      const observer = new ResizeObserver(measure);
      observer.observe(contentEl);
      return () => observer.disconnect();
    }, [notifications, panelWidth]);

    // Click-outside & Escape close handling
    useEffect(() => {
      if (!isOpen) return;

      const handlePointerDown = (event: PointerEvent) => {
        if (!rootRef.current?.contains(event.target as Node)) {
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

    const focusMenuItem = useCallback((index: number) => {
      const rows = contentRef.current?.querySelectorAll<HTMLButtonElement>(
        '[role="menuitem"]:not(:disabled)',
      );
      if (!rows?.length) return;
      const safeIndex = (index + rows.length) % rows.length;
      rows[safeIndex]?.focus();
    }, []);

    const handleTriggerKeyDown = (
      event: ReactKeyboardEvent<HTMLButtonElement>,
    ) => {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        if (!isOpen) {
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
      if (!isOpen || !contentRef.current) return;

      const rows = Array.from(
        contentRef.current.querySelectorAll<HTMLButtonElement>(
          '[role="menuitem"]:not(:disabled)',
        ),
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
      }
    };

    const handleNotificationSelect = (item: NotificationItem) => {
      setLocallyReadIds((prev) => {
        if (prev.has(item.id)) return prev;
        const next = new Set(prev);
        next.add(item.id);
        return next;
      });
      setOpen(false);
      onNotificationClick?.(item);
    };

    const handleMarkAllRead = () => {
      setLocallyReadIds(new Set(notifications.map((item) => item.id)));
      onMarkAllRead?.();
    };

    const {
      blur,
      matrix,
      filterPad,
      triggerSize,
      detachGap,
      dropInset,
      rawPanelRadius,
      visualPanelRadius,
    } = GOOEY;

    const contentLeft =
      align === "left"
        ? 0
        : align === "right"
          ? triggerSize - panelWidth
          : (triggerSize - panelWidth) / 2;

    const minLeft = Math.min(0, contentLeft);
    const maxRight = Math.max(triggerSize, contentLeft + panelWidth);
    const unionWidth = maxRight - minLeft;

    const openOffset = triggerSize + detachGap;
    const filterBoxWidth = unionWidth + filterPad * 2;
    const filterBoxHeight = openOffset + panelHeight + filterPad * 2;

    const triggerBlobLeft = filterPad - minLeft;
    const dropSize = triggerSize - dropInset * 2;

    const closedX = triggerBlobLeft + dropInset;
    const openX = triggerBlobLeft + contentLeft;

    const dropletTransition = reducedMotion
      ? { duration: 0.14, ease: "easeOut" as const }
      : isOpen
        ? SPRINGS.detachOpen
        : SPRINGS.detachClose;

    return (
      <div
        ref={setRootRef}
        data-slot="notification-dropdown"
        data-state={isOpen ? "open" : "closed"}
        style={{ width: triggerSize, height: triggerSize }}
        className={cn(
          "relative inline-block font-sans select-none",
          isOpen ? "z-30" : "z-10",
          className,
        )}
        {...props}
      >
        {/* Pure borderless SVG gooey blob filter */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute h-0 w-0 overflow-hidden"
        >
          <defs>
            <filter
              id={filterId}
              x="-20%"
              y="-20%"
              width="140%"
              height="140%"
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
          className="pointer-events-none absolute z-10 [filter:drop-shadow(0_18px_38px_rgba(15,23,42,0.095))_drop-shadow(0_4px_10px_rgba(15,23,42,0.05))_drop-shadow(0_1px_2px_rgba(15,23,42,0.035))]"
          style={{
            top: -filterPad,
            left: minLeft - filterPad,
            width: filterBoxWidth,
            height: filterBoxHeight,
          }}
        >
          <div
            className="relative h-full w-full"
            style={{
              filter: reducedMotion ? undefined : `url(#${filterId})`,
            }}
          >
            {/* Stationary Circular Bell Surface */}
            <div
              className="absolute rounded-full bg-white"
              style={{
                top: filterPad,
                left: triggerBlobLeft,
                width: triggerSize,
                height: triggerSize,
              }}
            />

            {/* Detaching Liquid Notification Panel */}
            <motion.div
              initial={false}
              animate={
                isOpen
                  ? {
                      x: openX,
                      y: openOffset,
                      width: panelWidth,
                      height: panelHeight,
                      borderRadius: reducedMotion
                        ? visualPanelRadius
                        : rawPanelRadius,
                    }
                  : {
                      x: closedX,
                      y: dropInset,
                      width: dropSize,
                      height: dropSize,
                      borderRadius: dropSize / 2,
                    }
              }
              transition={dropletTransition}
              style={{
                top: filterPad,
                left: 0,
                willChange: "transform, width, height",
              }}
              className="absolute bg-white"
            />
          </div>
        </div>

        {/* Crisp Unfiltered Bell Trigger (z-20) */}
        <button
          ref={triggerRef}
          type="button"
          aria-label={
            unreadCount > 0
              ? `${triggerAriaLabel}, ${unreadCount} unread`
              : triggerAriaLabel
          }
          aria-expanded={isOpen}
          aria-haspopup="menu"
          aria-controls={menuId}
          onClick={() => setOpen(!isOpen)}
          onKeyDown={handleTriggerKeyDown}
          style={{ width: triggerSize, height: triggerSize }}
          className="group relative z-20 inline-flex cursor-pointer items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-neutral-900/20 focus-visible:ring-offset-2"
        >
          <motion.span
            style={{ transformOrigin: "50% 20%" }}
            animate={
              reducedMotion
                ? undefined
                : isOpen
                  ? { rotate: [0, -11, 8, -3, 0] }
                  : { rotate: 0 }
            }
            transition={{ duration: 0.45, ease: EASE_OUT }}
            className="flex items-center justify-center"
          >
            <BellStateIcon
              hasUnread={unreadCount > 0}
              className="h-[19px] w-[19px]"
            />
          </motion.span>

          <AnimatePresence>
            {unreadCount > 0 && (
              <motion.span
                key="unread-dot"
                aria-hidden="true"
                initial={reducedMotion ? false : { scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={reducedMotion ? undefined : { scale: 0, opacity: 0 }}
                transition={{ duration: 0.2, ease: EASE_OUT }}
                className="pointer-events-none absolute top-[10px] right-[10px] h-[7px] w-[7px] rounded-full bg-amber-500 shadow-[0_0_0_2px_#ffffff]"
              />
            )}
          </AnimatePresence>
        </button>

        {/* Crisp Unfiltered Notification Panel (z-20) */}
        <motion.div
          ref={contentRef}
          id={menuId}
          role="menu"
          aria-label={menuAriaLabel}
          aria-hidden={!isOpen}
          onKeyDown={handleMenuKeyDown}
          onMouseLeave={() => setActiveId(null)}
          initial={false}
          animate={
            isOpen
              ? { opacity: 1, y: 0 }
              : { opacity: 0, y: reducedMotion ? 0 : -5 }
          }
          transition={
            isOpen
              ? reducedMotion
                ? { duration: 0.12 }
                : SPRINGS.contentEnter
              : SPRINGS.contentExit
          }
          style={{
            top: openOffset,
            left: contentLeft,
            width: panelWidth,
            borderRadius: visualPanelRadius,
            pointerEvents: isOpen ? "auto" : "none",
          }}
          className="absolute z-20 overflow-hidden p-2"
        >
          {/* Quiet Header */}
          <div className="mb-1.5 flex items-center justify-between px-2 pt-1 pb-0.5">
            <div className="flex items-baseline gap-1.5">
              <p className="text-[13px] font-medium tracking-[-0.01em] text-neutral-900">
                {headerTitle}
              </p>
              {unreadCount > 0 && (
                <span className="text-[11.5px] font-normal text-neutral-400 tabular-nums">
                  {unreadCount} new
                </span>
              )}
            </div>

            <AnimatePresence initial={false}>
              {unreadCount > 0 && (
                <motion.button
                  key="mark-all"
                  type="button"
                  tabIndex={isOpen ? 0 : -1}
                  onClick={handleMarkAllRead}
                  initial={reducedMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={reducedMotion ? undefined : { opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="cursor-pointer text-[11.5px] font-medium text-neutral-400 transition-colors duration-150 hover:text-neutral-900 focus-visible:underline focus-visible:outline-none"
                >
                  {markAllLabel}
                </motion.button>
              )}
            </AnimatePresence>
          </div>

          {/* Staggered Cascade List — Scrollbar Completely Hidden */}
          <div className="flex max-h-72 [scrollbar-width:none] flex-col gap-0.5 overflow-x-hidden overflow-y-auto [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            {resolvedItems.length > 0 ? (
              resolvedItems.map((item, index) => {
                const fallback = resolveFallbackIcon(item.id, item.isUnread);
                const tone = item.tone ?? fallback.tone;
                const unreadToneStyle = UNREAD_TONE_STYLES[tone];
                const iconNode =
                  typeof item.icon === "function"
                    ? item.icon({ unread: item.isUnread })
                    : (item.icon ?? fallback.icon);
                const isHighlighted = isOpen && activeId === item.id;

                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    role="menuitem"
                    tabIndex={isOpen ? 0 : -1}
                    aria-label={`${item.title}. ${item.body}`}
                    onMouseEnter={() => setActiveId(item.id)}
                    onFocus={() => setActiveId(item.id)}
                    onClick={() => handleNotificationSelect(item)}
                    initial={false}
                    animate={
                      isOpen
                        ? {
                            opacity: 1,
                            y: 0,
                            filter: "blur(0px)",
                          }
                        : {
                            opacity: 0,
                            y: reducedMotion ? 0 : 10,
                            filter: reducedMotion ? "blur(0px)" : "blur(3px)",
                          }
                    }
                    transition={
                      isOpen
                        ? {
                            duration: reducedMotion ? 0 : 0.3,
                            delay: reducedMotion ? 0 : 0.08 + index * 0.055,
                            ease: EASE_OUT,
                          }
                        : {
                            duration: reducedMotion ? 0 : 0.09,
                            delay: 0,
                            ease: "easeIn",
                          }
                    }
                    className="relative flex w-full cursor-pointer items-start gap-2.5 rounded-[11px] px-2 py-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-neutral-900/15"
                  >
                    {/* Soft unread surface tint */}
                    {item.isUnread && !isHighlighted && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 rounded-[11px] bg-[#F7F6F3]/85"
                      />
                    )}

                    {/* Gliding hover pill */}
                    {isHighlighted && (
                      <motion.span
                        layoutId={pillLayoutId}
                        aria-hidden="true"
                        transition={
                          reducedMotion ? { duration: 0.08 } : SPRINGS.hoverPill
                        }
                        className="pointer-events-none absolute inset-0 rounded-[11px] bg-neutral-900/[0.045]"
                      />
                    )}

                    {/* Solid single-color icon when unread -> Dual-tone black & grey when read */}
                    <span
                      className={cn(
                        "relative z-10 mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-[9px] transition-colors duration-300",
                        item.isUnread
                          ? cn(unreadToneStyle.surface, unreadToneStyle.icon)
                          : "bg-neutral-900/[0.045] text-neutral-900",
                      )}
                    >
                      {iconNode}
                    </span>

                    {/* Copy & timestamp */}
                    <span className="relative z-10 min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="flex min-w-0 items-center gap-1.5">
                          <span
                            className={cn(
                              "truncate text-[12.5px] leading-snug tracking-[-0.01em] transition-colors duration-200",
                              item.isUnread
                                ? "font-medium text-neutral-900"
                                : "font-normal text-neutral-600",
                            )}
                          >
                            {item.title}
                          </span>
                          {item.isUnread && (
                            <span
                              aria-hidden="true"
                              className={cn(
                                "h-1.5 w-1.5 shrink-0 rounded-full",
                                unreadToneStyle.dot,
                              )}
                            />
                          )}
                        </span>
                        <span className="shrink-0 font-mono text-[10px] text-neutral-400">
                          {item.time}
                        </span>
                      </span>

                      <span className="mt-0.5 block truncate text-[11.5px] leading-snug text-neutral-400">
                        {item.body}
                      </span>
                    </span>
                  </motion.button>
                );
              })
            ) : (
              <motion.div
                initial={false}
                animate={isOpen ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }}
                transition={{
                  duration: reducedMotion ? 0 : 0.24,
                  delay: reducedMotion || !isOpen ? 0 : 0.1,
                  ease: EASE_OUT,
                }}
                className="flex flex-col items-center justify-center gap-1.5 py-7 text-center"
              >
                <span className="flex size-8 items-center justify-center rounded-[10px] bg-neutral-900/[0.045]">
                  <DeployStateIcon
                    solid={false}
                    className="h-[17px] w-[17px]"
                  />
                </span>
                <p className="text-[12px] text-neutral-400">{emptyLabel}</p>
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>
    );
  },
);

NotificationDropdown.displayName = "NotificationDropdown";
