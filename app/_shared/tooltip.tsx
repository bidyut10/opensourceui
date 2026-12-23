import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

type TooltipProps = Readonly<{
  label: string;
  side?: "top" | "bottom" | "top-mobile-bottom-desktop";
  align?: "center" | "start" | "end";
  className?: string;
  children: ReactNode;
}>;

/**
 * Clean white tooltip with a directional pointer arrow, replacing native browser
 * `title` tooltips without altering trigger layout.
 */
export function Tooltip({
  label,
  side = "top",
  align = "center",
  className,
  children,
}: TooltipProps) {
  const positionClass =
    side === "bottom"
      ? "top-full mt-2"
      : side === "top-mobile-bottom-desktop"
        ? "bottom-full mb-2 md:top-full md:bottom-auto md:mt-2 md:mb-0"
        : "bottom-full mb-2";

  const alignClass =
    align === "start"
      ? "left-0"
      : align === "end"
        ? "right-0"
        : "left-1/2 -translate-x-1/2";

  const arrowAlignClass =
    align === "start"
      ? "left-3"
      : align === "end"
        ? "right-3"
        : "left-1/2 -translate-x-1/2";

  const arrowSideClass =
    side === "bottom"
      ? "-top-1 border-t border-l"
      : side === "top-mobile-bottom-desktop"
        ? "-bottom-1 border-r border-b md:-top-1 md:bottom-auto md:border-t md:border-r-0 md:border-b-0 md:border-l"
        : "-bottom-1 border-r border-b";

  return (
    <span className={cn("group/tooltip relative inline-flex", className)}>
      {children}
      <span
        role="tooltip"
        className={cn(
          "pointer-events-none absolute z-50 w-max max-w-60 scale-95 rounded-lg border border-stone-200/80 bg-white px-2.5 py-1 font-sans text-[11px] font-medium whitespace-nowrap text-stone-800 opacity-0 shadow-[0_6px_20px_-6px_rgba(24,24,27,0.16)] transition-all duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/tooltip:scale-100 group-hover/tooltip:opacity-100 group-focus-visible/tooltip:scale-100 group-focus-visible/tooltip:opacity-100",
          positionClass,
          alignClass,
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "absolute size-2 rotate-45 border-stone-200/80 bg-white",
            arrowSideClass,
            arrowAlignClass,
          )}
        />
        <span className="relative z-10">{label}</span>
      </span>
    </span>
  );
}
