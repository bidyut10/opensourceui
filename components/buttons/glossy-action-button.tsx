"use client";

import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ReactNode,
} from "react";
import Link from "next/link";

export type ButtonVariant =
  "primary" | "brand" | "secondary" | "outline" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

interface ButtonBaseProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  withArrow?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  className?: string;
  children: ReactNode;
}

type AnchorButtonProps = ButtonBaseProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof ButtonBaseProps> & {
    href: string;
    prefetch?: boolean | null;
  };

type NativeButtonProps = ButtonBaseProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof ButtonBaseProps> & {
    href?: undefined;
  };

export type ButtonProps = AnchorButtonProps | NativeButtonProps;

const TOP_SHEEN =
  "before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:h-1/2 before:bg-linear-to-b";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: [
    TOP_SHEEN,
    "before:from-white/14 before:via-white/3 before:to-transparent",
    "bg-linear-to-b from-neutral-700 via-neutral-900 to-black text-white",
    "inset-ring inset-ring-white/12",
    "inset-shadow-2xs inset-shadow-white/30",
    "shadow-sm shadow-black/20",
    "hover:from-neutral-600 hover:via-neutral-800 hover:to-neutral-950 hover:shadow-md hover:shadow-black/25",
    "active:translate-y-px active:from-neutral-900 active:via-neutral-950 active:to-black active:shadow-none active:inset-shadow-black/60",
  ].join(" "),

  brand: [
    TOP_SHEEN,
    "before:from-white/18 before:via-white/4 before:to-transparent",
    "bg-linear-to-b from-blue-500 via-blue-700 to-neutral-950 text-white",
    "inset-ring inset-ring-blue-300/25",
    "inset-shadow-2xs inset-shadow-blue-200/45",
    "shadow-sm shadow-blue-950/30",
    "hover:from-blue-400 hover:via-blue-600 hover:to-neutral-950 hover:shadow-md hover:shadow-blue-950/35",
    "active:translate-y-px active:from-blue-700 active:via-blue-800 active:to-black active:shadow-none active:inset-shadow-black/50",
  ].join(" "),

  secondary: [
    TOP_SHEEN,
    "before:from-white/18 before:via-white/4 before:to-transparent",
    "bg-linear-to-b from-[#4F92FF] via-[#3982FE] to-[#256AE8] text-white",
    "inset-ring inset-ring-white/20",
    "inset-shadow-2xs inset-shadow-white/40",
    "shadow-[0_1px_2px_rgba(37,106,232,0.22)]",
    "hover:from-[#5D9BFF] hover:via-[#4389FF] hover:to-[#2D72F0] hover:shadow-[0_3px_10px_-2px_rgba(57,130,254,0.34)]",
    "active:translate-y-px active:from-[#2F75F0] active:via-[#266BE8] active:to-[#1F5ED4] active:shadow-none",
  ].join(" "),

  outline: [
    "bg-linear-to-b from-white via-stone-50 to-stone-100 text-stone-950",
    "inset-ring inset-ring-stone-900/10 inset-shadow-2xs inset-shadow-white",
    "shadow-xs shadow-stone-900/6",
    "hover:from-white hover:via-white hover:to-stone-100 hover:inset-ring-stone-900/18",
    "active:translate-y-px active:shadow-none active:from-stone-100 active:to-stone-100",
  ].join(" "),

  ghost:
    "bg-transparent text-stone-600 hover:text-stone-950 hover:bg-stone-900/5 active:translate-y-px",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-8.5 px-3 text-[12.5px] rounded-xl gap-1.5",
  md: "h-10.5 px-4.5 text-[13.5px] rounded-xl gap-2",
  lg: "h-12 px-5.5 text-sm rounded-2xl gap-2",
};

const ARROW_SIZE: Record<ButtonSize, number> = {
  sm: 13,
  md: 15,
  lg: 16,
};

function joinClasses(...classes: Array<string | false | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function MorphingChevronArrow({
  size = 15,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={joinClasses("shrink-0 overflow-visible", className)}
    >
      <path
        d="M2.5 8H12.25"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        className="opacity-0 transition-[stroke-dashoffset,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] [stroke-dasharray:10] [stroke-dashoffset:10] group-hover:opacity-90 group-hover:[stroke-dashoffset:0]"
      />
      <path
        d="M6.25 3.75L10.5 8L6.25 12.25"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[2.25px]"
      />
    </svg>
  );
}

export function Button(props: ButtonProps) {
  const {
    variant = "primary",
    size = "md",
    fullWidth = false,
    withArrow = false,
    leftIcon,
    rightIcon,
    className,
    children,
    ...rest
  } = props;

  const isDarkSurface =
    variant === "primary" || variant === "brand" || variant === "secondary";

  const classes = joinClasses(
    "group relative overflow-hidden inline-flex items-center justify-center font-normal tracking-[-0.01em] whitespace-nowrap select-none cursor-pointer transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3982FE]/35 focus-visible:ring-offset-2 focus-visible:ring-offset-stone-50 disabled:pointer-events-none disabled:opacity-50",
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    fullWidth && "w-full",
    className,
  );

  const content = (
    <span className="relative z-10 inline-flex items-center justify-center gap-[inherit]">
      {leftIcon && <span className="inline-flex shrink-0">{leftIcon}</span>}
      <span>{children}</span>
      {rightIcon && <span className="inline-flex shrink-0">{rightIcon}</span>}
      {withArrow && (
        <MorphingChevronArrow
          size={ARROW_SIZE[size]}
          className={isDarkSurface ? "text-white" : "text-stone-700"}
        />
      )}
    </span>
  );

  if (typeof props.href === "string") {
    const { href, ...anchorProps } = rest as Omit<
      AnchorButtonProps,
      keyof ButtonBaseProps
    >;

    const isExternalOrHash =
      href.startsWith("http") ||
      href.startsWith("mailto:") ||
      href.startsWith("#");

    if (isExternalOrHash) {
      return (
        <a href={href} className={classes} {...anchorProps}>
          {content}
        </a>
      );
    }

    return (
      <Link href={href} className={classes} {...anchorProps}>
        {content}
      </Link>
    );
  }

  const { type = "button", ...buttonProps } = rest as Omit<
    NativeButtonProps,
    keyof ButtonBaseProps
  >;

  return (
    <button type={type} className={classes} {...buttonProps}>
      {content}
    </button>
  );
}

export { Button as GlossyActionButton };
