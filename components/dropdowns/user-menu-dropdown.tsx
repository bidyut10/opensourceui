"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type SVGProps,
} from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/cn";

/**
 * Pure borderless gooey liquid calibration:
 * At blur=6 and alpha threshold 12/26 (~0.46), the trigger pill and dropdown
 * fuse across an elastic liquid neck while gap < ~9px, then pinch cleanly into
 * two separate borderless surfaces at detachGap=12px.
 */
const GOOEY = {
  blur: 6,
  matrix: "1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 26 -12",
  filterPad: 48,
  detachGap: 12,
  dropInset: 4,
  rawPanelRadius: 11,
  visualPanelRadius: 15,
} as const;

const SPRINGS = {
  detachOpen: {
    type: "spring" as const,
    stiffness: 300,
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
    duration: 0.2,
    delay: 0.055,
    ease: [0.22, 1, 0.36, 1] as const,
  },
  contentExit: {
    duration: 0.1,
    ease: [0.4, 0, 1, 1] as const,
  },
};

/* -------------------------------------------------------------------------- */
/* Inline Dual-Tone SVG Icons                                                 */
/* -------------------------------------------------------------------------- */

function UserDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <circle
        cx="10"
        cy="6.75"
        r="3.25"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M4.25 16.25C4.25 13.63 6.82 11.75 10 11.75C13.18 11.75 15.75 13.63 15.75 16.25"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SettingsDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M8.72 3.15C9.04 2.45 10.96 2.45 11.28 3.15L11.68 4.02C11.88 4.46 12.39 4.68 12.85 4.53L13.76 4.24C14.5 4 15.46 4.96 15.22 5.7L14.93 6.61C14.78 7.07 15 7.58 15.44 7.78L16.31 8.18C17.01 8.5 17.01 10.42 16.31 10.74L15.44 11.14C15 11.34 14.78 11.85 14.93 12.31L15.22 13.22C15.46 13.96 14.5 14.92 13.76 14.68L12.85 14.39C12.39 14.24 11.88 14.46 11.68 14.9L11.28 15.77C10.96 16.47 9.04 16.47 8.72 15.77L8.32 14.9C8.12 14.46 7.61 14.24 7.15 14.39L6.24 14.68C5.5 14.92 4.54 13.96 4.78 13.22L5.07 12.31C5.22 11.85 5 11.34 4.56 11.14L3.69 10.74C2.99 10.42 2.99 8.5 3.69 8.18L4.56 7.78C5 7.58 5.22 7.07 5.07 6.61L4.78 5.7C4.54 4.96 5.5 4 6.24 4.24L7.15 4.53C7.61 4.68 8.12 4.46 8.32 4.02L8.72 3.15Z"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
      <circle
        cx="10"
        cy="9.46"
        r="2.2"
        fill="white"
        stroke="currentColor"
        strokeWidth="1.45"
      />
    </svg>
  );
}

function MailDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <rect
        x="2.75"
        y="4.5"
        width="14.5"
        height="11"
        rx="2.5"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <path
        d="M3.25 5.75L9.12 9.85C9.65 10.22 10.35 10.22 10.88 9.85L16.75 5.75V6.75C16.75 5.51 15.74 4.5 14.5 4.5H5.5C4.26 4.5 3.25 5.51 3.25 6.75V5.75Z"
        fill="currentColor"
        fillOpacity="0.18"
      />
      <rect
        x="2.75"
        y="4.5"
        width="14.5"
        height="11"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="1.45"
      />
      <path
        d="M3.5 6.25L9.14 10.12C9.66 10.48 10.34 10.48 10.86 10.12L16.5 6.25"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SignOutDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M4.75 3.75H9.5C10.33 3.75 11 4.42 11 5.25V14.75C11 15.58 10.33 16.25 9.5 16.25H4.75C3.92 16.25 3.25 15.58 3.25 14.75V5.25C3.25 4.42 3.92 3.75 4.75 3.75Z"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path
        d="M10.75 4.75V4.5C10.75 3.81 10.19 3.25 9.5 3.25H5.25C4.15 3.25 3.25 4.15 3.25 5.25V14.75C3.25 15.85 4.15 16.75 5.25 16.75H9.5C10.19 16.75 10.75 16.19 10.75 15.5V15.25"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      <path
        d="M8.5 10H16.5M13.75 7.25L16.5 10L13.75 12.75"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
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
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Types & Defaults                                                           */
/* -------------------------------------------------------------------------- */

/** Single row in the user menu — action, shortcut, or separator. */
export type UserMenuItem = Readonly<{
  id?: string;
  label?: string;
  icon?: ReactNode;
  kbd?: string;
  danger?: boolean;
  disabled?: boolean;
  separator?: boolean;
  onClick?: () => void;
}>;

export type UserMenuDropdownProps = Readonly<
  {
    userName?: string;
    userEmail?: string;
    avatarSrc?: string;
    avatarAlt?: string;
    items?: readonly UserMenuItem[];
    align?: "left" | "center" | "right";
    panelWidth?: number;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    onItemClick?: (item: UserMenuItem) => void;
  } & ComponentPropsWithoutRef<"div">
>;

const defaultItems: readonly UserMenuItem[] = [
  {
    id: "profile",
    label: "View Profile",
    icon: <UserDuotoneIcon className="h-4 w-4" />,
    onClick: () => {},
  },
  {
    id: "settings",
    label: "Account Settings",
    icon: <SettingsDuotoneIcon className="h-4 w-4" />,
    kbd: "⌘S",
    onClick: () => {},
  },
  {
    id: "messages",
    label: "Messages",
    icon: <MailDuotoneIcon className="h-4 w-4" />,
    kbd: "⌘M",
    onClick: () => {},
  },
  { id: "separator-sign-out", separator: true },
  {
    id: "sign-out",
    label: "Sign Out",
    icon: <SignOutDuotoneIcon className="h-4 w-4" />,
    danger: true,
    onClick: () => {},
  },
];

function getInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "?"
  );
}

/* -------------------------------------------------------------------------- */
/* UserMenuDropdown Component                                                 */
/* -------------------------------------------------------------------------- */

export const UserMenuDropdown = forwardRef<
  HTMLDivElement,
  UserMenuDropdownProps
>(
  (
    {
      userName = "Bidyut Kundu",
      userEmail = "bidyut.kundu.dev@gmail.com",
      avatarSrc = "/images/avatars/profile-picture.webp",
      avatarAlt = "User",
      items = defaultItems,
      align = "center",
      panelWidth = 228,
      open: controlledOpen,
      onOpenChange,
      onItemClick,
      className,
      ...props
    },
    forwardedRef,
  ) => {
    const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
    const [activeKey, setActiveKey] = useState<string | null>(null);
    const [avatarFailed, setAvatarFailed] = useState(false);
    const [triggerSize, setTriggerSize] = useState({ width: 220, height: 48 });
    const [panelHeight, setPanelHeight] = useState(168);

    const isControlled = controlledOpen !== undefined;
    const isOpen = isControlled ? controlledOpen : uncontrolledOpen;

    const rootRef = useRef<HTMLDivElement | null>(null);
    const triggerRef = useRef<HTMLButtonElement | null>(null);
    const contentRef = useRef<HTMLDivElement | null>(null);

    const rawId = useId();
    const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
    const filterId = `user-menu-goo-${safeId}`;
    const menuId = `user-menu-panel-${safeId}`;
    const pillLayoutId = `user-menu-pill-${safeId}`;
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
        if (!next) setActiveKey(null);
        if (!isControlled) setUncontrolledOpen(next);
        onOpenChange?.(next);
      },
      [isControlled, onOpenChange],
    );

    useEffect(() => {
      const frame = requestAnimationFrame(() => setAvatarFailed(false));
      return () => cancelAnimationFrame(frame);
    }, [avatarSrc]);

    // Measure trigger pill & dropdown height dynamically so the liquid blobs match exactly
    useLayoutEffect(() => {
      const triggerEl = triggerRef.current;
      const contentEl = contentRef.current;
      if (!triggerEl && !contentEl) return;

      const measure = () => {
        if (triggerEl) {
          const w = triggerEl.offsetWidth;
          const h = triggerEl.offsetHeight;
          if (w > 0 && h > 0) {
            setTriggerSize((prev) =>
              prev.width === w && prev.height === h
                ? prev
                : { width: w, height: h },
            );
          }
        }
        if (contentEl) {
          const h = contentEl.offsetHeight;
          if (h > 0) {
            setPanelHeight((prev) => (prev === h ? prev : h));
          }
        }
      };

      measure();
      const observer = new ResizeObserver(measure);
      if (triggerEl) observer.observe(triggerEl);
      if (contentEl) observer.observe(contentEl);
      return () => observer.disconnect();
    }, [items, panelWidth, userEmail, userName]);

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
      const buttons = contentRef.current?.querySelectorAll<HTMLButtonElement>(
        '[role="menuitem"]:not(:disabled)',
      );
      if (!buttons?.length) return;
      const safeIndex = (index + buttons.length) % buttons.length;
      buttons[safeIndex]?.focus();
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

      const buttons = Array.from(
        contentRef.current.querySelectorAll<HTMLButtonElement>(
          '[role="menuitem"]:not(:disabled)',
        ),
      );
      if (!buttons.length) return;

      const idx = buttons.indexOf(document.activeElement as HTMLButtonElement);

      if (event.key === "ArrowDown") {
        event.preventDefault();
        buttons[(idx + 1) % buttons.length]?.focus();
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        buttons[(idx - 1 + buttons.length) % buttons.length]?.focus();
      } else if (event.key === "Home") {
        event.preventDefault();
        buttons[0]?.focus();
      } else if (event.key === "End") {
        event.preventDefault();
        buttons[buttons.length - 1]?.focus();
      } else if (event.key === "Tab") {
        setOpen(false);
      }
    };

    const handleItemSelect = (item: UserMenuItem) => {
      if (item.disabled) return;
      setOpen(false);
      item.onClick?.();
      onItemClick?.(item);
    };

    const {
      blur,
      matrix,
      filterPad,
      detachGap,
      dropInset,
      rawPanelRadius,
      visualPanelRadius,
    } = GOOEY;

    const contentLeft =
      align === "left"
        ? 0
        : align === "right"
          ? triggerSize.width - panelWidth
          : (triggerSize.width - panelWidth) / 2;

    const minLeft = Math.min(0, contentLeft);
    const maxRight = Math.max(triggerSize.width, contentLeft + panelWidth);
    const unionWidth = maxRight - minLeft;

    const openOffset = triggerSize.height + detachGap;
    const filterBoxWidth = unionWidth + filterPad * 2;
    const filterBoxHeight = openOffset + panelHeight + filterPad * 2;

    const triggerBlobLeft = filterPad - minLeft;
    const pillRadius = triggerSize.height / 2;
    const dropWidth = Math.max(16, triggerSize.width - dropInset * 2);
    const dropHeight = Math.max(16, triggerSize.height - dropInset * 2);

    const closedX = triggerBlobLeft + dropInset;
    const openX = triggerBlobLeft + contentLeft;

    const dropletTransition = reducedMotion
      ? { duration: 0.14, ease: "easeOut" as const }
      : isOpen
        ? SPRINGS.detachOpen
        : SPRINGS.detachClose;

    const showAvatarImage = Boolean(avatarSrc?.trim()) && !avatarFailed;

    return (
      <div
        ref={setRootRef}
        data-slot="user-menu-dropdown"
        data-state={isOpen ? "open" : "closed"}
        className={cn(
          "relative inline-block font-sans select-none",
          isOpen ? "z-30" : "z-10",
          className,
        )}
        {...props}
      >
        {/* Pure borderless SVG gooey liquid filter */}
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
          className="pointer-events-none absolute z-10 [filter:drop-shadow(0_16px_36px_rgba(15,23,42,0.09))_drop-shadow(0_3px_8px_rgba(15,23,42,0.05))_drop-shadow(0_1px_2px_rgba(15,23,42,0.035))]"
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
            {/* Stationary Profile Pill Surface */}
            <div
              className="absolute bg-white"
              style={{
                top: filterPad,
                left: triggerBlobLeft,
                width: triggerSize.width,
                height: triggerSize.height,
                borderRadius: pillRadius,
              }}
            />

            {/* Detaching Liquid Menu Card */}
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
                      width: dropWidth,
                      height: dropHeight,
                      borderRadius: dropHeight / 2,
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

        {/* Crisp Unfiltered Profile Trigger (z-20) */}
        <button
          ref={triggerRef}
          type="button"
          aria-label={`User menu for ${userName}`}
          aria-expanded={isOpen}
          aria-haspopup="menu"
          aria-controls={menuId}
          onClick={() => setOpen(!isOpen)}
          onKeyDown={handleTriggerKeyDown}
          className="group relative z-20 inline-flex h-12 cursor-pointer items-center gap-3 rounded-full pr-4 pl-1.5 outline-none focus-visible:ring-2 focus-visible:ring-neutral-900/20 focus-visible:ring-offset-2"
        >
          <span className="relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-neutral-900 text-[12px] font-medium text-white">
            {showAvatarImage ? (
              <Image
                src={avatarSrc}
                alt={avatarAlt}
                fill
                sizes="36px"
                onError={() => setAvatarFailed(true)}
                className="object-cover"
              />
            ) : (
              <span aria-hidden="true">{getInitials(userName)}</span>
            )}
          </span>

          <span className="min-w-0 text-left">
            <span className="block truncate text-[13.5px] leading-tight font-medium tracking-[-0.01em] text-neutral-800 transition-colors duration-150 group-hover:text-neutral-950">
              {userName}
            </span>
            <span className="mt-0.5 block truncate text-[11px] leading-tight text-neutral-400">
              {userEmail}
            </span>
          </span>

          <ChevronDownIcon
            className={cn(
              "h-3.5 w-3.5 shrink-0 text-neutral-400 transition-[transform,color] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:text-neutral-700",
              isOpen && "rotate-180 text-neutral-700",
            )}
          />
        </button>

        {/* Crisp Unfiltered Menu Content (z-20) */}
        <motion.div
          ref={contentRef}
          id={menuId}
          role="menu"
          aria-label={`${userName} menu`}
          aria-hidden={!isOpen}
          onKeyDown={handleMenuKeyDown}
          onMouseLeave={() => setActiveKey(null)}
          initial={false}
          animate={
            isOpen
              ? { opacity: 1, y: 0, scale: 1 }
              : {
                  opacity: 0,
                  y: reducedMotion ? 0 : -6,
                  scale: reducedMotion ? 1 : 0.975,
                }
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
            transformOrigin: `top ${align}`,
            pointerEvents: isOpen ? "auto" : "none",
          }}
          className="absolute z-20 overflow-hidden p-1.5"
        >
          <div className="flex flex-col gap-0.5">
            {items.map((item, index) => {
              const rowKey = item.id ?? item.label ?? `separator-${index}`;

              if (item.separator) {
                return (
                  <div
                    key={rowKey}
                    role="separator"
                    className="mx-2 my-1 h-px bg-neutral-900/[0.06]"
                  />
                );
              }

              const isHighlighted = isOpen && activeKey === rowKey;

              return (
                <button
                  key={rowKey}
                  type="button"
                  role="menuitem"
                  disabled={item.disabled}
                  tabIndex={isOpen && !item.disabled ? 0 : -1}
                  aria-label={item.label}
                  onMouseEnter={() => !item.disabled && setActiveKey(rowKey)}
                  onFocus={() => !item.disabled && setActiveKey(rowKey)}
                  onClick={() => handleItemSelect(item)}
                  className={cn(
                    "relative flex h-[34px] w-full cursor-pointer items-center justify-between gap-4 rounded-[9px] px-2.5 text-left text-[13px] font-normal tracking-[-0.01em] transition-colors duration-150 outline-none",
                    "disabled:pointer-events-none disabled:opacity-35",
                    item.danger
                      ? isHighlighted
                        ? "text-red-600"
                        : "text-red-500/90"
                      : isHighlighted
                        ? "text-neutral-950"
                        : "text-neutral-700",
                  )}
                >
                  {isHighlighted && (
                    <motion.span
                      layoutId={pillLayoutId}
                      aria-hidden="true"
                      transition={
                        reducedMotion ? { duration: 0.08 } : SPRINGS.hoverPill
                      }
                      className={cn(
                        "pointer-events-none absolute inset-0 rounded-[9px]",
                        item.danger
                          ? "bg-red-500/[0.08]"
                          : "bg-neutral-900/[0.05]",
                      )}
                    />
                  )}

                  <span className="relative z-10 flex min-w-0 items-center gap-2.5">
                    {item.icon ? (
                      <span
                        className={cn(
                          "flex h-4 w-4 shrink-0 items-center justify-center transition-colors duration-150 [&>svg]:size-4",
                          item.danger
                            ? "text-red-500"
                            : isHighlighted
                              ? "text-neutral-900"
                              : "text-neutral-400",
                        )}
                      >
                        {item.icon}
                      </span>
                    ) : null}
                    <span className="truncate">{item.label}</span>
                  </span>

                  {item.kbd ? (
                    <kbd
                      className={cn(
                        "relative z-10 shrink-0 font-mono text-[10.5px] font-normal transition-colors duration-150",
                        item.danger
                          ? "text-red-400/80"
                          : isHighlighted
                            ? "text-neutral-500"
                            : "text-neutral-400/90",
                      )}
                    >
                      {item.kbd}
                    </kbd>
                  ) : null}
                </button>
              );
            })}
          </div>
        </motion.div>
      </div>
    );
  },
);

UserMenuDropdown.displayName = "UserMenuDropdown";
