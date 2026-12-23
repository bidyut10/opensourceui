import {
  forwardRef,
  type ComponentPropsWithoutRef,
  type ReactNode,
  type SVGProps,
} from "react";

import { cn } from "@/lib/cn";

function DuotoneSidebarIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      {...props}
    >
      <rect
        x="2.25"
        y="3.25"
        width="13.5"
        height="11.5"
        rx="2.6"
        fill="currentColor"
        fillOpacity="0.1"
      />
      <path
        d="M4.85 3.25H6.75V14.75H4.85C3.41 14.75 2.25 13.59 2.25 12.15V5.85C2.25 4.41 3.41 3.25 4.85 3.25Z"
        fill="currentColor"
        fillOpacity="0.22"
      />
      <rect
        x="2.25"
        y="3.25"
        width="13.5"
        height="11.5"
        rx="2.6"
        stroke="currentColor"
        strokeWidth="1.3"
      />
      <path
        d="M6.75 3.6V14.4"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function DuotoneArrowIcon({
  direction = "left",
  className,
  ...props
}: SVGProps<SVGSVGElement> & { direction?: "left" | "right" }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      className={cn(direction === "right" && "scale-x-[-1]", className)}
      {...props}
    >
      <path
        d="M14.25 9H5.25"
        stroke="currentColor"
        strokeOpacity="0.32"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      <path
        d="M8.75 5.25L5 9L8.75 12.75"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DuotoneShareIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      {...props}
    >
      <rect
        x="3.5"
        y="7.75"
        width="11"
        height="7"
        rx="2"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path
        d="M5.25 7.75H4.85C4.1 7.75 3.5 8.35 3.5 9.1V13.4C3.5 14.15 4.1 14.75 4.85 14.75H13.15C13.9 14.75 14.5 14.15 14.5 13.4V9.1C14.5 8.35 13.9 7.75 13.15 7.75H12.75"
        stroke="currentColor"
        strokeOpacity="0.55"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M9 11V3.25M9 3.25L6.5 5.75M9 3.25L11.5 5.75"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DuotoneTabsIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      {...props}
    >
      <rect
        x="6.25"
        y="3.25"
        width="8.5"
        height="8.5"
        rx="2.1"
        fill="currentColor"
        fillOpacity="0.18"
      />
      <rect
        x="3.25"
        y="6.25"
        width="8.5"
        height="8.5"
        rx="2.1"
        fill="currentColor"
        fillOpacity="0.08"
        stroke="currentColor"
        strokeWidth="1.3"
      />
    </svg>
  );
}

function DuotonePlusIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      {...props}
    >
      <rect
        x="2.75"
        y="2.75"
        width="12.5"
        height="12.5"
        rx="3.5"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <path
        d="M9 5.75V12.25M5.75 9H12.25"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

type BrowserMockupCardProps = Readonly<
  ComponentPropsWithoutRef<"div"> & {
    domain?: string;
    path?: string;
    viewportClassName?: string;
    children?: ReactNode;
  }
>;

export const BrowserMockupCard = forwardRef<
  HTMLDivElement,
  BrowserMockupCardProps
>(
  (
    {
      className,
      domain = "opensourceui.in",
      path = "/components",
      viewportClassName,
      children,
      ...props
    },
    ref,
  ) => {
    return (
      <div
        ref={ref}
        data-slot="laptop-mockup-card"
        className={cn("mx-auto w-full max-w-5xl font-sans", className)}
        {...props}
      >
        <div className="group/browser relative flex w-full flex-col rounded-[24px] bg-stone-100/80 p-2 ring-1 ring-stone-950/[0.05] backdrop-blur-md md:p-2.5">
          <div className="grid h-10 shrink-0 grid-cols-[auto_1fr_auto] items-center gap-3 px-2.5 pb-1.5 select-none md:h-11 md:px-3 md:pb-2">
            <div className="flex items-center gap-3.5">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-stone-300/90 transition-colors duration-200 group-hover/browser:bg-[#FF5F57]" />
                <span className="h-2.5 w-2.5 rounded-full bg-stone-300/90 transition-colors duration-200 group-hover/browser:bg-[#FEBC2E]" />
                <span className="h-2.5 w-2.5 rounded-full bg-stone-300/90 transition-colors duration-200 group-hover/browser:bg-[#28C840]" />
              </div>

              <div className="hidden items-center gap-1 text-stone-500 md:flex">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg transition-colors duration-150 hover:bg-stone-950/[0.045] hover:text-stone-800">
                  <DuotoneSidebarIcon className="h-4 w-4" />
                </span>
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg transition-colors duration-150 hover:bg-stone-950/[0.045] hover:text-stone-800">
                  <DuotoneArrowIcon direction="left" className="h-4 w-4" />
                </span>
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-stone-400/70">
                  <DuotoneArrowIcon direction="right" className="h-4 w-4" />
                </span>
              </div>
            </div>

            <div className="flex justify-center">
              <div className="flex h-7.5 w-full max-w-md items-center justify-center gap-2 rounded-[10px] bg-white/95 px-2.5 text-xs">
                <div className="flex min-w-0 items-center truncate tracking-tight">
                  <span className="truncate font-medium text-stone-700">
                    {domain}
                  </span>
                  {path ? (
                    <span className="truncate font-normal text-stone-400">
                      {path}
                    </span>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="hidden items-center gap-1 text-stone-500 md:flex">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg transition-colors duration-150 hover:bg-stone-950/[0.045] hover:text-stone-800">
                <DuotoneShareIcon className="h-4 w-4" />
              </span>
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg transition-colors duration-150 hover:bg-stone-950/[0.045] hover:text-stone-800">
                <DuotonePlusIcon className="h-4 w-4" />
              </span>
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg transition-colors duration-150 hover:bg-stone-950/[0.045] hover:text-stone-800">
                <DuotoneTabsIcon className="h-4 w-4" />
              </span>
            </div>
          </div>

          <div
            className={cn(
              "relative flex min-h-[320px] w-full flex-col overflow-hidden rounded-[16px] bg-white md:min-h-[440px]",
              viewportClassName,
            )}
          >
            {children}
          </div>
        </div>
      </div>
    );
  },
);

BrowserMockupCard.displayName = "BrowserMockupCard";
