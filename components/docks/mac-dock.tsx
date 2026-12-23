"use client";

import {
  forwardRef,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";

import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";

import { cn } from "@/lib/cn";

import {
  AdobePhotoshopIcon,
  AppleAppStoreIcon,
  AppleMusicIcon,
  AppleSafariIcon,
  NotionCalendarIcon,
  SpotifyIcon,
} from "./Icons";

export type MacDockItem = Readonly<{
  title: string;
  icon: ReactNode;
  href: string;
}>;

export type MacDockProps = Readonly<
  {
    items?: readonly MacDockItem[];
    desktopClassName?: string;
  } & Omit<ComponentPropsWithoutRef<"div">, "children">
>;

const DEFAULT_ITEMS: readonly MacDockItem[] = [
  {
    title: "Adobe Photoshop",
    href: "#",
    icon: <AdobePhotoshopIcon className="size-full" />,
  },
  {
    title: "Spotify",
    href: "#",
    icon: <SpotifyIcon className="size-full" />,
  },
  {
    title: "Notion Calendar",
    href: "#",
    icon: <NotionCalendarIcon className="size-full" />,
  },
  {
    title: "Apple Music",
    href: "#",
    icon: <AppleMusicIcon className="size-full" />,
  },
  {
    title: "App Store",
    href: "#",
    icon: <AppleAppStoreIcon className="size-full" />,
  },
  {
    title: "Safari",
    href: "#",
    icon: <AppleSafariIcon className="size-full" />,
  },
];

const SPRING_CONFIG = {
  mass: 0.1,
  stiffness: 170,
  damping: 13,
};

function DockLink({
  href,
  className,
  children,
  ariaLabel,
  onFocus,
  onBlur,
}: Readonly<{
  href: string;
  className?: string;
  children: ReactNode;
  ariaLabel: string;
  onFocus?: () => void;
  onBlur?: () => void;
}>) {
  if (!href || href === "#") {
    return (
      <button
        type="button"
        aria-label={ariaLabel}
        onFocus={onFocus}
        onBlur={onBlur}
        className={className}
      >
        {children}
      </button>
    );
  }

  return (
    <Link
      href={href}
      aria-label={ariaLabel}
      onFocus={onFocus}
      onBlur={onBlur}
      className={className}
    >
      {children}
    </Link>
  );
}

function DockIcon({
  mouseX,
  item,
  reducedMotion,
}: Readonly<{
  mouseX: MotionValue<number>;
  item: MacDockItem;
  reducedMotion: boolean;
}>) {
  const ref = useRef<HTMLSpanElement>(null);

  const distance = useTransform(mouseX, (val) => {
    if (reducedMotion || !Number.isFinite(val)) return 145;
    const bounds = ref.current?.getBoundingClientRect();
    if (!bounds) return 145;
    return val - bounds.left - bounds.width / 2;
  });

  const sizeTransform = useTransform(distance, [-145, 0, 145], [44, 76, 44]);
  const liftTransform = useTransform(distance, [-145, 0, 145], [0, -4, 0]);

  const size = useSpring(sizeTransform, SPRING_CONFIG);
  const y = useSpring(liftTransform, SPRING_CONFIG);

  const [hovered, setHovered] = useState(false);

  return (
    <DockLink
      href={item.href}
      ariaLabel={item.title}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      className="group inline-flex shrink-0 cursor-pointer items-end justify-center border-0 bg-transparent p-0 outline-none"
    >
      <motion.span
        ref={ref}
        style={
          reducedMotion
            ? { width: 44, height: 44 }
            : { width: size, height: size, y }
        }
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className="relative flex aspect-square shrink-0 items-center justify-center transition-transform duration-150 group-active:translate-y-0.5"
      >
        <AnimatePresence>
          {hovered && (
            <motion.span
              initial={
                reducedMotion
                  ? { opacity: 1, y: 0, x: "-50%" }
                  : { opacity: 0, y: 6, x: "-50%" }
              }
              animate={{ opacity: 1, y: 0, x: "-50%" }}
              exit={reducedMotion ? undefined : { opacity: 0, y: 3, x: "-50%" }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute -top-9 left-1/2 z-30 block w-fit rounded-[7px] bg-neutral-950 px-2.5 py-1 text-[11px] leading-none font-medium tracking-[-0.01em] whitespace-nowrap text-white shadow-[0_6px_16px_-4px_rgba(0,0,0,0.35)]"
            >
              {item.title}
            </motion.span>
          )}
        </AnimatePresence>

        <span className="block size-full filter-[drop-shadow(0_3px_5px_rgba(0,0,0,0.12))] transition-[filter] duration-200 group-hover:filter-[drop-shadow(0_8px_12px_rgba(0,0,0,0.18))]">
          {item.icon}
        </span>
      </motion.span>
    </DockLink>
  );
}

export const MacDock = forwardRef<HTMLDivElement, MacDockProps>(
  ({ className, items = DEFAULT_ITEMS, desktopClassName, ...props }, ref) => {
    const mouseX = useMotionValue(Infinity);
    const reducedMotion = Boolean(useReducedMotion());

    return (
      <div
        ref={ref}
        data-slot="mac-dock"
        className={cn("relative overflow-visible pt-14 font-sans", className)}
        {...props}
      >
        <motion.nav
          aria-label="Application dock"
          onMouseMove={(e) => mouseX.set(e.clientX)}
          onPointerMove={(e) => mouseX.set(e.clientX)}
          onMouseLeave={() => mouseX.set(Infinity)}
          onPointerLeave={() => mouseX.set(Infinity)}
          className={cn(
            "relative mx-auto flex h-[66px] w-fit items-end gap-2.5 rounded-[22px] bg-gradient-to-b from-[#FAF9F6]/90 to-[#F1EFEA]/85 px-3.5 pb-[11px] backdrop-blur-2xl",
            "shadow-[0_0_0_1px_rgba(24,24,27,0.06),0_18px_38px_-14px_rgba(24,24,27,0.16),0_4px_12px_-2px_rgba(24,24,27,0.06),inset_0_1px_0_rgba(255,255,255,0.95),inset_0_-1px_2px_rgba(24,24,27,0.04)]",
            "dark:from-neutral-900/85 dark:to-neutral-950/90 dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_20px_42px_-12px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.12)]",
            desktopClassName,
          )}
        >
          {items.map((item) => (
            <DockIcon
              key={item.title}
              mouseX={mouseX}
              item={item}
              reducedMotion={reducedMotion}
            />
          ))}
        </motion.nav>
      </div>
    );
  },
);

MacDock.displayName = "MacDock";
