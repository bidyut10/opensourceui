"use client";

import {
  forwardRef,
  useState,
  type ComponentPropsWithoutRef,
  type SVGProps,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/cn";
import { Github } from "@/icons/brands/github";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

function MorphText({
  text,
  direction = 1,
  reducedMotion,
  className,
}: {
  text: string;
  direction?: number;
  reducedMotion: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "relative inline-grid items-center justify-items-center overflow-hidden",
        className,
      )}
    >
      <AnimatePresence mode="sync" initial={false}>
        <motion.span
          key={text}
          initial={
            reducedMotion
              ? false
              : { opacity: 0, y: direction >= 0 ? 5 : -5, filter: "blur(3px)" }
          }
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={
            reducedMotion
              ? { opacity: 0 }
              : { opacity: 0, y: direction >= 0 ? -5 : 5, filter: "blur(3px)" }
          }
          transition={{ duration: reducedMotion ? 0 : 0.22, ease: EASE_OUT }}
          className="col-start-1 row-start-1 whitespace-nowrap"
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function StarDuotoneIcon({
  active = false,
  className,
}: {
  active?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path
        d="M9 2.35L11.02 6.45L15.55 7.11L12.27 10.3L13.05 14.81L9 12.68L4.95 14.81L5.73 10.3L2.45 7.11L6.98 6.45L9 2.35Z"
        fill="currentColor"
        fillOpacity={active ? 1 : 0.14}
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
        className="transition-[fill-opacity] duration-250 ease-out"
      />
    </svg>
  );
}

function ForkDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <circle
        cx="4.5"
        cy="3.75"
        r="1.6"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.25"
      />
      <circle
        cx="11.5"
        cy="3.75"
        r="1.6"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.25"
      />
      <circle
        cx="8"
        cy="12.25"
        r="1.6"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.25"
      />
      <path
        d="M4.5 5.35V6.5C4.5 7.6 5.4 8.25 8 8.25C10.6 8.25 11.5 7.6 11.5 6.5V5.35M8 8.25V10.65"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
    </svg>
  );
}

export type GitHubRepoCardProps = Readonly<
  {
    owner?: string;
    name?: string;
    description?: string;
    language?: string;
    languageColor?: string;
    stars?: number;
    forks?: number;
    onStar?: (starred: boolean) => void;
  } & ComponentPropsWithoutRef<"div">
>;

// Production-ready GitHub Repo component — styled with Tailwind CSS.
export const GitHubRepoCard = forwardRef<HTMLDivElement, GitHubRepoCardProps>(
  (
    {
      className,
      owner = "bidyut-kundu",
      name = "opensourceui",
      description = "270+ production-ready Next.js UI components. Copy, paste, ship.",
      language = "TypeScript",
      languageColor = "bg-blue-500",
      stars = 1284,
      forks = 142,
      onStar,
      ...props
    },
    ref,
  ) => {
    const [starred, setStarred] = useState(false);
    const reducedMotion = Boolean(useReducedMotion());

    const count = stars + (starred ? 1 : 0);

    const toggleStar = () => {
      const next = !starred;
      setStarred(next);
      onStar?.(next);
    };

    return (
      <div
        ref={ref}
        data-slot="github-repo-card"
        className={cn(
          "w-72 max-w-full rounded-[20px] bg-white p-4 font-sans select-none",
          "shadow-[0_18px_42px_-16px_rgba(15,23,42,0.11),0_4px_12px_-3px_rgba(15,23,42,0.05),0_1px_2px_rgba(15,23,42,0.03)]",
          className,
        )}
        {...props}
      >
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <Github size={16} className="shrink-0 text-neutral-900" />
            <span className="truncate text-[13px] tracking-[-0.01em] text-neutral-500">
              <span className="font-medium text-neutral-700">{owner}</span>
              <span className="mx-0.5 text-neutral-300">/</span>
              <span className="font-semibold text-neutral-950">{name}</span>
            </span>
          </div>

          <span className="shrink-0 rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-medium tracking-[0.01em] text-neutral-500">
            Public
          </span>
        </div>

        <p className="mb-4 text-[12.5px] leading-[1.55] text-neutral-600">
          {description}
        </p>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3.5 text-[11.5px] text-neutral-500">
            <span className="flex items-center gap-1.5">
              <span
                className={cn(
                  "h-2.5 w-2.5 shrink-0 rounded-full",
                  languageColor,
                )}
              />
              <span>{language}</span>
            </span>

            <span className="flex items-center gap-1 text-neutral-500 tabular-nums">
              <ForkDuotoneIcon className="h-3.5 w-3.5 text-neutral-400" />
              <span>{forks.toLocaleString()}</span>
            </span>
          </div>

          <button
            type="button"
            onClick={toggleStar}
            aria-pressed={starred}
            data-slot="github-repo-card-star"
            className={cn(
              "inline-flex min-w-[74px] cursor-pointer items-center justify-center gap-1.5 rounded-[10px] px-2.5 py-1.5 text-[11.5px] font-medium transition-[background-color,color,opacity] duration-200 focus-visible:outline-none active:opacity-80",
              starred
                ? "bg-amber-500/[0.12] text-amber-700"
                : "bg-neutral-100/90 text-neutral-700 hover:bg-neutral-200/70 hover:text-neutral-950",
            )}
          >
            <span
              className={cn(
                "flex shrink-0 items-center justify-center transition-colors duration-200",
                starred ? "text-amber-500" : "text-neutral-500",
              )}
            >
              <StarDuotoneIcon active={starred} className="h-3.5 w-3.5" />
            </span>

            <MorphText
              text={count.toLocaleString()}
              direction={starred ? 1 : -1}
              reducedMotion={reducedMotion}
              className="tabular-nums"
            />
          </button>
        </div>
      </div>
    );
  },
);

GitHubRepoCard.displayName = "GitHubRepoCard";
