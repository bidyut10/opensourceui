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

function MiniThumbGlyph(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M4.2 5.4V9.6H2.7C2.31 9.6 2 9.29 2 8.9V6.1C2 5.71 2.31 5.4 2.7 5.4H4.2ZM4.2 5.4L5.95 2.35C6.2 1.92 6.85 2.02 6.96 2.51L7.12 3.25C7.2 3.6 7.12 3.96 6.92 4.26L6.65 4.7H9.08C9.75 4.7 10.23 5.33 10.06 5.98L9.48 8.38C9.33 9.09 8.71 9.6 7.98 9.6H4.2V5.4Z"
        fill="currentColor"
      />
    </svg>
  );
}

function MiniHeartGlyph(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M6 10.1L5.32 9.48C2.9 7.3 1.3 5.85 1.3 4.08C1.3 2.63 2.44 1.5 3.88 1.5C4.7 1.5 5.49 1.88 6 2.48C6.51 1.88 7.3 1.5 8.12 1.5C9.56 1.5 10.7 2.63 10.7 4.08C10.7 5.85 9.1 7.3 6.68 9.48L6 10.1Z"
        fill="currentColor"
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

function ShareDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M11.75 4.25L16.5 8.75L11.75 13.25V10.5C7.95 10.5 5.45 11.95 3.75 15C4.25 10.45 6.95 7.25 11.75 7.25V4.25Z"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export type FacebookPostCardProps = Readonly<
  {
    username?: string;
    timestamp?: string;
    content?: string;
    reactions?: number;
    comments?: number;
    shares?: number;
    avatar?: string;
    postImage?: string;
    avatarAlt?: string;
    imageAlt?: string;
    menuIcon?: ReactNode;
    likeIcon?: ReactNode;
    heartIcon?: ReactNode;
    commentIcon?: ReactNode;
    shareIcon?: ReactNode;
    onLike?: () => void;
    onComment?: () => void;
    onShare?: () => void;
  } & ComponentPropsWithoutRef<"div">
>;

// Production-ready Facebook Post component — styled with Tailwind CSS.
export const FacebookPostCard = forwardRef<
  HTMLDivElement,
  FacebookPostCardProps
>(
  (
    {
      className,
      username = "Bidyut Kundu",
      timestamp = "3 hours ago",
      content = "Just launched a new side project — an open-source collection of minimal React UI cards.",
      reactions = 312,
      comments = 48,
      shares = 9,
      avatar = "/images/avatars/profile-picture.webp",
      postImage = "/images/background/background7.webp",
      avatarAlt = "User avatar",
      imageAlt = "Facebook post image",
      menuIcon,
      likeIcon,
      heartIcon,
      commentIcon,
      shareIcon,
      onLike,
      onComment,
      onShare,
      ...props
    },
    ref,
  ) => {
    const [liked, setLiked] = useState(false);
    const reducedMotion = Boolean(useReducedMotion());

    const reactionCount = reactions + (liked ? 1 : 0);

    const handleLike = () => {
      setLiked((prev) => !prev);
      onLike?.();
    };

    return (
      <div
        ref={ref}
        data-slot="facebook-post-card"
        className={cn(
          "w-xs max-w-full rounded-[20px] bg-white p-4 font-sans select-none",
          "shadow-[0_18px_42px_-16px_rgba(15,23,42,0.11),0_4px_12px_-3px_rgba(15,23,42,0.05),0_1px_2px_rgba(15,23,42,0.03)]",
          className,
        )}
        {...props}
      >
        {/* Post header */}
        <div
          data-slot="facebook-post-card-header"
          className="mb-3 flex items-center gap-3"
        >
          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full bg-neutral-900">
            <Image
              src={avatar}
              alt={avatarAlt}
              fill
              sizes="40px"
              className="object-cover"
            />
          </div>

          <div className="min-w-0 flex-1">
            <p
              title={username}
              className="truncate text-[13.5px] leading-snug font-semibold tracking-[-0.015em] text-neutral-900"
            >
              {username}
            </p>

            <p className="mt-0.5 flex items-center gap-1 text-[11.5px] leading-none text-neutral-400">
              <span>{timestamp}</span>
              <span aria-hidden="true">·</span>
              <ClockDuotoneIcon className="h-3 w-3 shrink-0 text-neutral-400" />
            </p>
          </div>

          <button
            type="button"
            aria-label="More options"
            className="-mr-1 flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-neutral-400 transition-colors duration-150 hover:bg-neutral-100 hover:text-neutral-700 focus-visible:outline-none"
          >
            {menuIcon ?? <EllipsisDuotoneIcon className="h-4 w-4" />}
          </button>
        </div>

        {/* Post content */}
        <p
          data-slot="facebook-post-card-content"
          className="mb-3 text-[13px] leading-[1.55] text-neutral-700"
        >
          {content}
        </p>

        {/* Post image */}
        <div className="relative mb-3 h-40 w-full overflow-hidden rounded-[14px] bg-neutral-100">
          <Image
            data-slot="facebook-post-card-image"
            src={postImage}
            alt={imageAlt}
            fill
            className="object-cover"
            sizes="320px"
          />
        </div>

        {/* Engagement summary */}
        <div
          data-slot="facebook-post-card-stats"
          className="mb-2.5 flex items-center justify-between px-0.5 text-[11.5px] text-neutral-500"
        >
          <span className="flex items-center gap-1.5">
            <span className="flex items-center">
              <span className="relative z-10 inline-flex size-[17px] items-center justify-center rounded-full bg-blue-500 text-white ring-2 ring-white">
                {likeIcon ?? <MiniThumbGlyph className="h-2.5 w-2.5" />}
              </span>
              <span className="-ml-1 inline-flex size-[17px] items-center justify-center rounded-full bg-rose-500 text-white ring-2 ring-white">
                {heartIcon ?? <MiniHeartGlyph className="h-2.5 w-2.5" />}
              </span>
            </span>

            <MorphText
              text={reactionCount.toLocaleString()}
              direction={liked ? 1 : -1}
              reducedMotion={reducedMotion}
              className="tabular-nums"
            />
          </span>

          <span className="text-neutral-400 tabular-nums">
            {comments.toLocaleString()} comments · {shares.toLocaleString()}{" "}
            shares
          </span>
        </div>

        <div aria-hidden="true" className="h-px bg-neutral-100" />

        {/* Post actions */}
        <div
          data-slot="facebook-post-card-actions"
          className="mt-1.5 flex gap-1"
        >
          <button
            type="button"
            aria-label={`Like post from ${username}`}
            aria-pressed={liked}
            onClick={handleLike}
            className={cn(
              "flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] py-2 text-[12px] font-medium transition-[background-color,color,opacity] duration-200 focus-visible:outline-none active:opacity-80",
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
            className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] py-2 text-[12px] font-medium text-neutral-500 transition-[background-color,color,opacity] duration-200 hover:bg-neutral-100/80 hover:text-neutral-900 focus-visible:outline-none active:opacity-80"
          >
            <span className="flex shrink-0 items-center justify-center">
              {commentIcon ?? <CommentDuotoneIcon className="h-4 w-4" />}
            </span>
            <span>Comment</span>
          </button>

          <button
            type="button"
            aria-label={`Share post from ${username}`}
            onClick={onShare}
            className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] py-2 text-[12px] font-medium text-neutral-500 transition-[background-color,color,opacity] duration-200 hover:bg-neutral-100/80 hover:text-neutral-900 focus-visible:outline-none active:opacity-80"
          >
            <span className="flex shrink-0 items-center justify-center">
              {shareIcon ?? <ShareDuotoneIcon className="h-4 w-4" />}
            </span>
            <span>Share</span>
          </button>
        </div>
      </div>
    );
  },
);

FacebookPostCard.displayName = "FacebookPostCard";
