"use client";

import {
  forwardRef,
  useState,
  type ComponentPropsWithoutRef,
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

function HeartDuotoneIcon({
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
        d="M10 16.45L8.92 15.48C5.1 12.02 2.75 9.88 2.75 7.22C2.75 5.06 4.44 3.4 6.58 3.4C7.8 3.4 8.97 3.97 10 4.88C11.03 3.97 12.2 3.4 13.42 3.4C15.56 3.4 17.25 5.06 17.25 7.22C17.25 9.88 14.9 12.02 11.08 15.48L10 16.45Z"
        fill="currentColor"
        fillOpacity={active ? 1 : 0.14}
        stroke="currentColor"
        strokeWidth="1.5"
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
        d="M10 3.25C6.13 3.25 3 6.13 3 9.7C3 11.05 3.45 12.31 4.22 13.34L3.35 16.5L6.68 15.58C7.68 15.95 8.81 16.15 10 16.15C13.87 16.15 17 13.27 17 9.7C17 6.13 13.87 3.25 10 3.25Z"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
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

export type ThreadsPostCardProps = Readonly<
  {
    username?: string;
    content?: string;
    time?: string;
    likes?: number;
    replies?: number;
    avatar?: string;
    postImage?: string;
    showImage?: boolean;
    onLike?: () => void;
  } & ComponentPropsWithoutRef<"div">
>;

// Production-ready Threads Post component — styled with Tailwind CSS.
export const ThreadsPostCard = forwardRef<HTMLDivElement, ThreadsPostCardProps>(
  (
    {
      className,
      username = "bidyut.dev",
      content = "Just dropped 14 new email & editor widgets. All white background, all interactive. Which one should I build next?",
      time = "1h",
      likes = 892,
      replies = 47,
      avatar = "/images/avatars/profile-picture.webp",
      postImage = "/images/background/background7.webp",
      showImage = true,
      onLike,
      ...props
    },
    ref,
  ) => {
    const [liked, setLiked] = useState(false);
    const [reposted, setReposted] = useState(false);
    const reducedMotion = Boolean(useReducedMotion());

    const likeCount = likes + (liked ? 1 : 0);
    const repostCount = 12 + (reposted ? 1 : 0);

    const handleLike = () => {
      setLiked((prev) => !prev);
      onLike?.();
    };

    return (
      <div
        ref={ref}
        data-slot="threads-post-card"
        className={cn(
          "w-72 max-w-full rounded-[22px] bg-white p-4 font-sans select-none",
          "shadow-[0_18px_42px_-16px_rgba(15,23,42,0.11),0_4px_12px_-3px_rgba(15,23,42,0.05),0_1px_2px_rgba(15,23,42,0.03)]",
          className,
        )}
        {...props}
      >
        <div className="flex gap-3">
          {/* Avatar + Thread Spine */}
          <div className="flex flex-col items-center">
            <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full bg-neutral-900">
              <Image
                src={avatar}
                alt={username}
                fill
                sizes="36px"
                className="object-cover"
              />
            </div>
            <div className="mt-2 w-[1.5px] flex-1 rounded-full bg-neutral-200/80" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-2">
              <span className="truncate text-[13.5px] font-semibold tracking-[-0.015em] text-neutral-900">
                {username}
              </span>
              <span className="shrink-0 text-[11.5px] text-neutral-400">
                {time}
              </span>
            </div>

            <p className="mt-1 text-[13px] leading-[1.52] text-neutral-700">
              {content}
            </p>

            {showImage && (
              <div className="relative mt-3 aspect-16/10 overflow-hidden rounded-[14px] bg-neutral-100">
                <Image
                  src={postImage}
                  alt="Thread attachment"
                  fill
                  sizes="240px"
                  className="object-cover"
                />
              </div>
            )}

            <div className="mt-3 flex items-center gap-3.5">
              {/* Like */}
              <button
                type="button"
                aria-label="Like"
                aria-pressed={liked}
                onClick={handleLike}
                className={cn(
                  "flex cursor-pointer items-center gap-1.5 transition-[color,opacity] duration-200 focus-visible:outline-none active:opacity-75",
                  liked
                    ? "text-rose-500"
                    : "text-neutral-500 hover:text-neutral-900",
                )}
              >
                <HeartDuotoneIcon
                  active={liked}
                  className="h-[17px] w-[17px] shrink-0"
                />
                <MorphText
                  text={String(likeCount)}
                  direction={liked ? 1 : -1}
                  reducedMotion={reducedMotion}
                  className="text-[11.5px] font-medium tabular-nums"
                />
              </button>

              {/* Reply */}
              <button
                type="button"
                aria-label="Reply"
                className="flex cursor-pointer items-center gap-1.5 text-neutral-500 transition-[color,opacity] duration-200 hover:text-neutral-900 focus-visible:outline-none active:opacity-75"
              >
                <CommentDuotoneIcon className="h-[17px] w-[17px] shrink-0" />
                <span className="text-[11.5px] font-medium tabular-nums">
                  {replies}
                </span>
              </button>

              {/* Repost */}
              <button
                type="button"
                aria-label="Repost"
                aria-pressed={reposted}
                onClick={() => setReposted((prev) => !prev)}
                className={cn(
                  "flex cursor-pointer items-center gap-1.5 transition-[color,opacity] duration-200 focus-visible:outline-none active:opacity-75",
                  reposted
                    ? "text-neutral-950"
                    : "text-neutral-500 hover:text-neutral-900",
                )}
              >
                <RepostDuotoneIcon
                  active={reposted}
                  className="h-[17px] w-[17px] shrink-0"
                />
                <MorphText
                  text={String(repostCount)}
                  direction={reposted ? 1 : -1}
                  reducedMotion={reducedMotion}
                  className="text-[11.5px] font-medium tabular-nums"
                />
              </button>

              {/* Share */}
              <button
                type="button"
                aria-label="Share"
                className="ml-auto flex cursor-pointer items-center justify-center text-neutral-500 transition-[color,opacity] duration-200 hover:text-neutral-900 focus-visible:outline-none active:opacity-75"
              >
                <SendDuotoneIcon className="h-[17px] w-[17px] shrink-0" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  },
);

ThreadsPostCard.displayName = "ThreadsPostCard";
