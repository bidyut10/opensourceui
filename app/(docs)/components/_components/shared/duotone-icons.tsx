import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & {
  size?: number;
};

export function DuotonePlusIcon({ size = 14, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      {...props}
    >
      <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity={0.16} />
      <path
        d="M12 8v8M8 12h8"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
      />
    </svg>
  );
}

export function HeroCursorUpRightIcon({ size = 20, ...props }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      {...props}
    >
      <g transform="rotate(90 12 12)">
        <path
          d="M4.46 6.76Q3.5 3.5 6.76 4.46L18.24 7.84Q21.5 8.8 19.2 10.02L15.67 11.89Q13.2 13.2 11.89 15.67L10.02 19.2Q8.8 21.5 7.84 18.24Z"
          fill="currentColor"
        />
      </g>
    </svg>
  );
}

export function DuotoneArrowUpRightIcon({ size = 14, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      {...props}
    >
      <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity={0.14} />
      <path
        d="M8.5 15.5L15.5 8.5M9.5 8.5h6v6"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function DuotoneBrowserIcon({ size = 14, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      {...props}
    >
      <rect
        x="3"
        y="4"
        width="18"
        height="16"
        rx="3"
        fill="currentColor"
        fillOpacity={0.16}
      />
      <rect
        x="3"
        y="4"
        width="18"
        height="16"
        rx="3"
        stroke="currentColor"
        strokeWidth={1.85}
      />
      <path
        d="M3 9h18"
        stroke="currentColor"
        strokeWidth={1.85}
        strokeLinecap="round"
      />
      <circle cx="6.5" cy="6.6" r="0.9" fill="currentColor" />
      <circle cx="9.2" cy="6.6" r="0.9" fill="currentColor" />
    </svg>
  );
}

export function DuotoneSearchIcon({ size = 15, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      {...props}
    >
      <circle cx="11" cy="11" r="7" fill="currentColor" fillOpacity={0.18} />
      <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth={1.9} />
      <path
        d="M20 20l-3.8-3.8"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
      />
    </svg>
  );
}

export function DuotoneFilterIcon({ size = 14, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      {...props}
    >
      <path
        d="M4 6h16l-6 7.2V19l-4-2v-3.8L4 6z"
        fill="currentColor"
        fillOpacity={0.2}
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function DuotoneSortAscIcon({ size = 15, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      {...props}
    >
      <rect
        x="4"
        y="5"
        width="7"
        height="14"
        rx="2"
        fill="currentColor"
        fillOpacity={0.16}
      />
      <path
        d="M7.5 7v10M7.5 17l-2.5-2.5M7.5 17l2.5-2.5M14 8h6M14 12h4.5M14 16h3"
        stroke="currentColor"
        strokeWidth={1.85}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function DuotoneSortDescIcon({ size = 15, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      {...props}
    >
      <rect
        x="4"
        y="5"
        width="7"
        height="14"
        rx="2"
        fill="currentColor"
        fillOpacity={0.16}
      />
      <path
        d="M7.5 17V7M7.5 7L5 9.5M7.5 7L10 9.5M14 8h3M14 12h4.5M14 16h6"
        stroke="currentColor"
        strokeWidth={1.85}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function DuotoneClearIcon({ size = 14, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      {...props}
    >
      <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity={0.18} />
      <path
        d="M15 9l-6 6M9 9l6 6"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
      />
    </svg>
  );
}

export function DuotoneArrowUpIcon({ size = 14, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      {...props}
    >
      <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity={0.16} />
      <path
        d="M12 16V8M8.5 11.5L12 8l3.5 3.5"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function DuotoneSidebarIcon({
  size = 22,
  collapsed = false,
  ...props
}: IconProps & { collapsed?: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      {...props}
    >
      <rect
        x="3"
        y="4"
        width="6.5"
        height="16"
        rx="2"
        fill="currentColor"
        fillOpacity={collapsed ? 0 : 0.85}
        className="transition-opacity duration-200"
      />
      <rect
        x="3"
        y="4"
        width="18"
        height="16"
        rx="3.5"
        stroke="currentColor"
        strokeWidth={1.75}
      />
      <path d="M9.5 4v16" stroke="currentColor" strokeWidth={1.75} />
    </svg>
  );
}

export function DuotoneDocsIcon({ size = 20, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      {...props}
    >
      <rect
        x="4"
        y="3.5"
        width="16"
        height="17"
        rx="3.5"
        fill="currentColor"
        fillOpacity={0.14}
        stroke="currentColor"
        strokeWidth={1.75}
      />
      <path
        d="M8.5 9h7M8.5 12.5h7M8.5 16h4.5"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
      />
    </svg>
  );
}

export function DuotoneArrowLeftIcon({ size = 14, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      {...props}
    >
      <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity={0.16} />
      <path
        d="M16 12H8M11.5 8.5L8 12l3.5 3.5"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function DuotoneCopyIcon({ size = 14, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      {...props}
    >
      <rect
        x="9"
        y="9"
        width="11"
        height="11"
        rx="2.5"
        fill="currentColor"
        fillOpacity={0.18}
        stroke="currentColor"
        strokeWidth={1.8}
      />
      <path
        d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </svg>
  );
}

export function DuotoneCheckIcon({ size = 12, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      {...props}
    >
      <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity={0.22} />
      <path
        d="M8.5 12.5l2.3 2.3 4.7-5.3"
        stroke="currentColor"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function DuotoneChevronLeftIcon({ size = 16, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      {...props}
    >
      <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity={0.14} />
      <path
        d="M14 7.5 9.5 12l4.5 4.5"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function DuotoneChevronRightIcon({ size = 16, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      {...props}
    >
      <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity={0.14} />
      <path
        d="m10 7.5 4.5 4.5-4.5 4.5"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function DuotoneArrowRightIcon({ size = 15, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      {...props}
    >
      <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity={0.14} />
      <path
        d="M7.5 12h9m0 0-3.5-3.5M16.5 12 13 15.5"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function DuotoneStarIcon({ size = 14, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      {...props}
    >
      <path
        d="m12 3.5 2.55 5.16 5.7.83-4.12 4.02.97 5.68L12 16.5l-5.1 2.69.97-5.68-4.12-4.02 5.7-.83L12 3.5Z"
        fill="currentColor"
        fillOpacity={0.18}
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function DuotoneMenuIcon({ size = 18, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      {...props}
    >
      <rect
        x="3.5"
        y="4.5"
        width="17"
        height="15"
        rx="3.5"
        fill="currentColor"
        fillOpacity={0.14}
      />
      <path
        d="M7 9h10M7 12h10M7 15h7"
        stroke="currentColor"
        strokeWidth={1.9}
        strokeLinecap="round"
      />
    </svg>
  );
}

export function DuotoneCommandIcon({ size = 14, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      {...props}
    >
      <rect
        x="9"
        y="9"
        width="6"
        height="6"
        fill="currentColor"
        fillOpacity={0.16}
      />
      <path
        d="M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3Z"
        stroke="currentColor"
        strokeWidth={1.9}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function DuotoneHomeIcon({ size = 14, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      {...props}
    >
      <path
        d="M4.5 10.5 12 4.5l7.5 6v8a1.5 1.5 0 0 1-1.5 1.5h-12A1.5 1.5 0 0 1 4.5 18.5v-8Z"
        fill="currentColor"
        fillOpacity={0.16}
        stroke="currentColor"
        strokeWidth={1.85}
        strokeLinejoin="round"
      />
      <path
        d="M9.5 20v-5.5h5V20"
        stroke="currentColor"
        strokeWidth={1.85}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function DuotoneGridIcon({ size = 14, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      {...props}
    >
      <rect
        x="4"
        y="4"
        width="6.5"
        height="6.5"
        rx="1.5"
        fill="currentColor"
        fillOpacity={0.18}
        stroke="currentColor"
        strokeWidth={1.85}
      />
      <rect
        x="13.5"
        y="4"
        width="6.5"
        height="6.5"
        rx="1.5"
        fill="currentColor"
        fillOpacity={0.12}
        stroke="currentColor"
        strokeWidth={1.85}
      />
      <rect
        x="4"
        y="13.5"
        width="6.5"
        height="6.5"
        rx="1.5"
        fill="currentColor"
        fillOpacity={0.12}
        stroke="currentColor"
        strokeWidth={1.85}
      />
      <rect
        x="13.5"
        y="13.5"
        width="6.5"
        height="6.5"
        rx="1.5"
        fill="currentColor"
        fillOpacity={0.18}
        stroke="currentColor"
        strokeWidth={1.85}
      />
    </svg>
  );
}
