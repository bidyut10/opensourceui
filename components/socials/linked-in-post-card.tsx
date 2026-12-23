"use client";

import {
  forwardRef,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
  type SVGProps,
} from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/cn";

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

function ClockDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <circle
        cx="8"
        cy="8"
        r="5.75"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.3"
      />
      <path
        d="M8 5.25V8.15L10.1 9.4"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function EllipsisDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <circle cx="4.5" cy="9" r="1.25" fill="currentColor" fillOpacity="0.55" />
      <circle cx="9" cy="9" r="1.25" fill="currentColor" />
      <circle
        cx="13.5"
        cy="9"
        r="1.25"
        fill="currentColor"
        fillOpacity="0.55"
      />
    </svg>
  );
}

function ThumbDuotoneIcon({
  active = false,
  className,
}: {
  active?: boolean;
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
        d="M6.75 9.25V16.25H4.25C3.56 16.25 3 15.69 3 15V10.5C3 9.81 3.56 9.25 4.25 9.25H6.75Z"
        fill="currentColor"
        fillOpacity={active ? 1 : 0.16}
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinejoin="round"
        className="transition-[fill-opacity] duration-250 ease-out"
      />
      <path
        d="M6.75 9.25L9.65 3.85C10.05 3.1 11.15 3.22 11.38 4.04L11.75 5.4C11.9 5.95 11.83 6.53 11.55 7.03L11 8H15.2C16.38 8 17.24 9.1 16.96 10.25L15.96 14.35C15.72 15.46 14.74 16.25 13.6 16.25H6.75V9.25Z"
        fill="currentColor"
        fillOpacity={active ? 0.3 : 0.1}
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinejoin="round"
        className="transition-[fill-opacity] duration-250 ease-out"
      />
    </svg>
  );
}

function CommentDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M3.75 6.25C3.75 4.73 4.98 3.5 6.5 3.5H13.5C15.02 3.5 16.25 4.73 16.25 6.25V11.25C16.25 12.77 15.02 14 13.5 14H8.95L5.7 16.45C5.23 16.8 4.55 16.47 4.55 15.88V13.85C4.05 13.38 3.75 12.7 3.75 11.95V6.25Z"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
      <path
        d="M7.25 7.75H12.75M7.25 10.35H10.75"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
    </svg>
  );
}

function RepostDuotoneIcon({
  active = false,
  className,
}: {
  active?: boolean;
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
      <rect
        x="4.5"
        y="5.75"
        width="11"
        height="8.5"
        rx="2.5"
        fill="currentColor"
        fillOpacity={active ? 0.24 : 0.1}
        className="transition-[fill-opacity] duration-250 ease-out"
      />
      <path
        d="M14.75 8.25V6.75C14.75 5.92 14.08 5.25 13.25 5.25H6.25M6.25 5.25L8.25 3.25M6.25 5.25L8.25 7.25"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5.25 11.75V13.25C5.25 14.08 5.92 14.75 6.75 14.75H13.75M13.75 14.75L11.75 12.75M13.75 14.75L11.75 16.75"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SendDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M16.75 3.5L9.15 11.1M16.75 3.5L11.85 16.75L9.15 11.1L3.5 8.4L16.75 3.5Z"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ArrowUpRightDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <circle cx="8" cy="8" r="6" fill="currentColor" fillOpacity="0.08" />
      <path
        d="M5.75 10.25L10.25 5.75M10.25 5.75H6.75M10.25 5.75V9.25"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export type LinkedInPostCardProps = Readonly<
  {
    username?: string;
    headline?: string;
    timestamp?: string;
    content?: string;
    hashtags?: string;
    websiteName?: string;
    websiteDescription?: string;
    reactions?: number;
    comments?: number;
    reposts?: number;
    avatar?: string;
    avatarAlt?: string;
    menuIcon?: ReactNode;
    likeIcon?: ReactNode;
    commentIcon?: ReactNode;
    repostIcon?: ReactNode;
    sendIcon?: ReactNode;
    onLike?: () => void;
    onComment?: () => void;
    onRepost?: () => void;
    onSend?: () => void;
  } & ComponentPropsWithoutRef<"div">
>;

// Production-ready LinkedIn Post component — styled with Tailwind CSS.
export const LinkedInPostCard = forwardRef<
  HTMLDivElement,
  LinkedInPostCardProps
>(
  (
    {
      className,
      username = "Bidyut Kundu",
      headline = "Software Developer · 1st",
      timestamp = "2h",
      content = "Excited to share my latest open-source UI library — built with accessibility and performance in mind.",
      hashtags = "#OpenSource #UI #React #FrontendDev",
      websiteName = "nexticons.in",
      websiteDescription = "Minimal, performant UI components for modern apps.",
      reactions = 842,
      comments = 57,
      reposts = 23,
      avatar = "/images/avatars/profile-picture.webp",
      avatarAlt = "User avatar",
      menuIcon,
      likeIcon,
      commentIcon,
      repostIcon,
      sendIcon,
      onLike,
      onComment,
      onRepost,
      onSend,
      ...props
    },
    ref,
  ) => {
    const [liked, setLiked] = useState(false);
    const [reposted, setReposted] = useState(false);
    const reducedMotion = Boolean(useReducedMotion());

    const reactionCount = reactions + (liked ? 1 : 0);
    const repostCount = reposts + (reposted ? 1 : 0);

    const handleLike = () => {
      setLiked((prev) => !prev);
      onLike?.();
    };

    const handleRepost = () => {
      setReposted((prev) => !prev);
      onRepost?.();
    };

    return (
      <div
        ref={ref}
        data-slot="linkedin-post-card"
        className={cn(
          "w-sm max-w-full rounded-[20px] bg-white p-5 font-sans select-none",
          "shadow-[0_18px_42px_-16px_rgba(15,23,42,0.11),0_4px_12px_-3px_rgba(15,23,42,0.05),0_1px_2px_rgba(15,23,42,0.03)]",
          className,
        )}
        {...props}
      >
        {/* Post header */}
        <div
          data-slot="linkedin-post-card-header"
          className="mb-3.5 flex items-start gap-3"
        >
          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full bg-neutral-900">
            <Image
              src={avatar}
              alt={avatarAlt}
              fill
              sizes="44px"
              className="object-cover"
            />
          </div>

          <div className="min-w-0 flex-1">
            <p
              title={username}
              className="truncate text-[14px] leading-snug font-semibold tracking-[-0.015em] text-neutral-900"
            >
              {username}
            </p>

            <p
              title={headline}
              className="mt-0.5 truncate text-[12px] leading-snug text-neutral-500"
            >
              {headline}
            </p>

            <p className="mt-0.5 flex items-center gap-1 text-[11px] leading-none text-neutral-400">
              <span>{timestamp}</span>
              <span aria-hidden="true">·</span>
              <ClockDuotoneIcon className="h-3 w-3 shrink-0 text-neutral-400" />
            </p>
          </div>

          <button
            type="button"
            aria-label="More options"
            className="-mt-0.5 -mr-1 flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-neutral-400 transition-colors duration-150 hover:bg-neutral-100 hover:text-neutral-700 focus-visible:outline-none"
          >
            {menuIcon ?? <EllipsisDuotoneIcon className="h-4 w-4" />}
          </button>
        </div>

        {/* Post content */}
        <div
          data-slot="linkedin-post-card-content"
          className="mb-3.5 space-y-1.5 text-[13.5px] leading-[1.56] text-neutral-800"
        >
          <p>{content}</p>
          <p className="text-[12.5px] font-medium text-blue-600">{hashtags}</p>
        </div>

        {/* Link preview */}
        <div
          data-slot="linkedin-post-card-preview"
          className="group/preview mb-3.5 flex items-center justify-between gap-3 rounded-[14px] bg-[#F6F5F1] px-3.5 py-3 transition-colors duration-200 hover:bg-[#EFECE6]"
        >
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12.5px] font-semibold tracking-[-0.01em] text-neutral-900">
              {websiteName}
            </p>
            <p className="mt-0.5 line-clamp-1 text-[12px] text-neutral-500">
              {websiteDescription}
            </p>
          </div>

          <ArrowUpRightDuotoneIcon className="h-5 w-5 shrink-0 text-neutral-400 transition-colors duration-200 group-hover/preview:text-neutral-700" />
        </div>

        {/* Engagement summary */}
        <div
          data-slot="linkedin-post-card-stats"
          className="flex items-center justify-between py-2.5 text-[11.5px] text-neutral-500"
        >
          <span className="flex items-center gap-1.5">
            <span className="flex shrink-0 items-center justify-center text-blue-600">
              {likeIcon ?? <ThumbDuotoneIcon active className="h-3.5 w-3.5" />}
            </span>
            <MorphText
              text={reactionCount.toLocaleString()}
              direction={liked ? 1 : -1}
              reducedMotion={reducedMotion}
              className="tabular-nums"
            />
            <span>reactions</span>
          </span>

          <span className="flex items-center gap-1 text-neutral-400 tabular-nums">
            <span>{comments.toLocaleString()} comments</span>
            <span aria-hidden="true">·</span>
            <MorphText
              text={repostCount.toLocaleString()}
              direction={reposted ? 1 : -1}
              reducedMotion={reducedMotion}
              className="tabular-nums"
            />
            <span>reposts</span>
          </span>
        </div>

        <div aria-hidden="true" className="h-px bg-neutral-100" />

        {/* Post actions */}
        <div data-slot="linkedin-post-card-actions" className="mt-2 flex gap-1">
          <button
            type="button"
            aria-label={`Like post from ${username}`}
            aria-pressed={liked}
            onClick={handleLike}
            className={cn(
              "flex flex-1 cursor-pointer flex-col items-center gap-1 rounded-[10px] py-1.5 text-[11px] font-medium transition-[background-color,color,opacity] duration-200 focus-visible:outline-none active:opacity-80",
              liked
                ? "bg-blue-500/[0.08] text-blue-600"
                : "text-neutral-500 hover:bg-neutral-100/80 hover:text-neutral-900",
            )}
          >
            <span className="flex shrink-0 items-center justify-center">
              {likeIcon ?? (
                <ThumbDuotoneIcon active={liked} className="h-4 w-4" />
              )}
            </span>
            <MorphText
              text={liked ? "Liked" : "Like"}
              direction={liked ? 1 : -1}
              reducedMotion={reducedMotion}
            />
          </button>

          <button
            type="button"
            aria-label={`Comment on post from ${username}`}
            onClick={onComment}
            className="flex flex-1 cursor-pointer flex-col items-center gap-1 rounded-[10px] py-1.5 text-[11px] font-medium text-neutral-500 transition-[background-color,color,opacity] duration-200 hover:bg-neutral-100/80 hover:text-neutral-900 focus-visible:outline-none active:opacity-80"
          >
            <span className="flex shrink-0 items-center justify-center">
              {commentIcon ?? <CommentDuotoneIcon className="h-4 w-4" />}
            </span>
            <span>Comment</span>
          </button>

          <button
            type="button"
            aria-label={`Repost post from ${username}`}
            aria-pressed={reposted}
            onClick={handleRepost}
            className={cn(
              "flex flex-1 cursor-pointer flex-col items-center gap-1 rounded-[10px] py-1.5 text-[11px] font-medium transition-[background-color,color,opacity] duration-200 focus-visible:outline-none active:opacity-80",
              reposted
                ? "bg-emerald-500/[0.09] text-emerald-700"
                : "text-neutral-500 hover:bg-neutral-100/80 hover:text-neutral-900",
            )}
          >
            <span className="flex shrink-0 items-center justify-center">
              {repostIcon ?? (
                <RepostDuotoneIcon active={reposted} className="h-4 w-4" />
              )}
            </span>
            <MorphText
              text={reposted ? "Reposted" : "Repost"}
              direction={reposted ? 1 : -1}
              reducedMotion={reducedMotion}
            />
          </button>

          <button
            type="button"
            aria-label={`Send post from ${username}`}
            onClick={onSend}
            className="flex flex-1 cursor-pointer flex-col items-center gap-1 rounded-[10px] py-1.5 text-[11px] font-medium text-neutral-500 transition-[background-color,color,opacity] duration-200 hover:bg-neutral-100/80 hover:text-neutral-900 focus-visible:outline-none active:opacity-80"
          >
            <span className="flex shrink-0 items-center justify-center">
              {sendIcon ?? <SendDuotoneIcon className="h-4 w-4" />}
            </span>
            <span>Send</span>
          </button>
        </div>
      </div>
    );
  },
);

LinkedInPostCard.displayName = "LinkedInPostCard";
