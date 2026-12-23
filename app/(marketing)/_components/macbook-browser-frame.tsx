import type { ReactNode, SVGProps } from "react";

export interface MacbookBrowserFrameProps {
  /** Primary domain shown in the floating tab bar */
  domain?: string;
  /** Optional muted route segment appended after the domain */
  path?: string;
  /** Viewport content (pass any animation or showcase component here later) */
  children?: ReactNode;
  /** Extra classes on the outer max-w-7xl container */
  className?: string;
  /** Override height/layout of the inner white viewport sheet */
  viewportClassName?: string;
}

const BOTTOM_FADE_MASK =
  "linear-gradient(to bottom, #000 0%, #000 44%, rgba(0, 0, 0, 0.94) 55%, rgba(0, 0, 0, 0.76) 67%, rgba(0, 0, 0, 0.48) 79%, rgba(0, 0, 0, 0.18) 90%, transparent 100%)";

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
  ...props
}: SVGProps<SVGSVGElement> & { direction?: "left" | "right" }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      className={
        direction === "right"
          ? `scale-x-[-1] ${props.className ?? ""}`.trim()
          : props.className
      }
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

export function MacbookBrowserFrame({
  domain = "opensourceui.in",
  path = "/components",
  children,
  className = "",
  viewportClassName = "",
}: MacbookBrowserFrameProps) {
  return (
    <div
      className={`mx-auto mt-6 w-full max-w-7xl overflow-x-clip px-4 sm:px-6 ${className}`.trim()}
    >
      {/* Padded mask wrapper lets the outer shadow breathe while fading smoothly into the page */}
      <div
        className="-mx-6 px-6 pt-6 pb-2 sm:-mx-10 sm:px-10 sm:pt-8"
        style={{
          maskImage: BOTTOM_FADE_MASK,
          WebkitMaskImage: BOTTOM_FADE_MASK,
        }}
      >
        {/* Outer frosted matte macOS shell — ring + layered shadow only, zero borders */}
        <div className="group/browser relative flex w-full flex-col rounded-t-[24px] bg-stone-100/80 p-2 pb-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_2px_8px_rgba(24,24,27,0.03),0_20px_48px_-14px_rgba(24,24,27,0.08),0_36px_80px_-24px_rgba(24,24,27,0.07)] ring-1 ring-stone-950/[0.05] backdrop-blur-md sm:p-2.5 sm:pb-0">
          {/* Borderless floating macOS tab strip */}
          <div className="grid h-10 shrink-0 grid-cols-[auto_1fr_auto] items-center gap-3 px-2.5 pb-1.5 select-none sm:h-11 sm:px-3 sm:pb-2">
            {/* Left: muted-to-color Mac window dots + dual-tone sidebar & history */}
            <div className="flex items-center gap-3.5">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-stone-300/90 transition-colors duration-200 group-hover/browser:bg-[#FF5F57]" />
                <span className="h-2.5 w-2.5 rounded-full bg-stone-300/90 transition-colors duration-200 group-hover/browser:bg-[#FEBC2E]" />
                <span className="h-2.5 w-2.5 rounded-full bg-stone-300/90 transition-colors duration-200 group-hover/browser:bg-[#28C840]" />
              </div>

              <div className="hidden items-center gap-1 text-stone-500 sm:flex">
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

            {/* Center: elevated borderless active tab capsule */}
            <div className="flex justify-center">
              <div className="flex h-7.5 w-full max-w-md items-center justify-center gap-2 rounded-[10px] bg-white/95 px-2.5 text-xs shadow-[0_1px_2px_rgba(24,24,27,0.05),0_4px_12px_-4px_rgba(24,24,27,0.04)]">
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

            {/* Right: dual-tone utility cluster */}
            <div className="hidden items-center gap-1 text-stone-500 sm:flex">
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

          {/* Lifted inner viewport sheet — pure white surface separation, zero borders */}
          <div
            className={`relative flex min-h-[500px] w-full flex-col overflow-hidden rounded-t-[16px] bg-white shadow-[0_-1px_6px_rgba(24,24,27,0.025),0_2px_12px_rgba(24,24,27,0.03)] sm:min-h-[600px] lg:min-h-[700px] ${viewportClassName}`.trim()}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
