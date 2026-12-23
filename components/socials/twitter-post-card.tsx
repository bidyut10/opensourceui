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
        strokeWidth="1.45"
        strokeLinejoin="round"
        className="transition-[fill-opacity] duration-250 ease-out"
      />
    </svg>
  );
}

function BookmarkDuotoneIcon({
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
        d="M5.5 4.25C5.5 3.42 6.17 2.75 7 2.75H13C13.83 2.75 14.5 3.42 14.5 4.25V16.85C14.5 17.36 13.91 17.64 13.51 17.32L10.35 14.78Q10 14.5 9.65 14.78L6.49 17.32C6.09 17.64 5.5 17.36 5.5 16.85V4.25Z"
        fill="currentColor"
        fillOpacity={active ? 1 : 0.14}
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinejoin="round"
        className="transition-[fill-opacity] duration-250 ease-out"
      />
    </svg>
  );
}

function ShareUploadDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M4.25 11.75V14.5C4.25 15.33 4.92 16 5.75 16H14.25C15.08 16 15.75 15.33 15.75 14.5V11.75H4.25Z"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path
        d="M4.25 12.25V14.5C4.25 15.33 4.92 16 5.75 16H14.25C15.08 16 15.75 15.33 15.75 14.5V12.25"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 11.75V4M10 4L7.25 6.75M10 4L12.75 6.75"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export type TwitterPostCardProps = Readonly<
  {
    username?: string;
    handle?: string;
    timestamp?: string;
    content?: string;
    hashtags?: string;
    comments?: number;
    reposts?: number;
    likes?: number;
    avatar?: string;
    avatarAlt?: string;
    menuIcon?: ReactNode;
    commentIcon?: ReactNode;
    repostIcon?: ReactNode;
    likeIcon?: ReactNode;
    bookmarkIcon?: ReactNode;
    shareIcon?: ReactNode;
    onComment?: () => void;
    onRepost?: () => void;
    onLike?: () => void;
    onBookmark?: () => void;
    onShare?: () => void;
  } & ComponentPropsWithoutRef<"div">
>;

// Production-ready Twitter Post component — styled with Tailwind CSS.
export const TwitterPostCard = forwardRef<HTMLDivElement, TwitterPostCardProps>(
  (
    {
      className,
      username = "Bidyut Kundu",
      handle = "@bidyut10",
      timestamp = "2h",
      content = "Building the future of UI with minimalist design and performance-first components. Obsessed with the little details.",
      hashtags = "#WebDev #Design",
      comments = 12,
      reposts = 38,
      likes = 450,
      avatar = "/images/avatars/profile-picture.webp",
      avatarAlt = "User avatar",
      menuIcon,
      commentIcon,
      repostIcon,
      likeIcon,
      bookmarkIcon,
      shareIcon,
      onComment,
      onRepost,
      onLike,
      onBookmark,
      onShare,
      ...props
    },
    ref,
  ) => {
    const [liked, setLiked] = useState(false);
    const [reposted, setReposted] = useState(false);
    const [bookmarked, setBookmarked] = useState(false);
    const reducedMotion = Boolean(useReducedMotion());

    const likeCount = likes + (liked ? 1 : 0);
    const repostCount = reposts + (reposted ? 1 : 0);

    const handleLike = () => {
      setLiked((prev) => !prev);
      onLike?.();
    };

    const handleRepost = () => {
      setReposted((prev) => !prev);
      onRepost?.();
    };

    const handleBookmark = () => {
      setBookmarked((prev) => !prev);
      onBookmark?.();
    };

    return (
      <div
        ref={ref}
        data-slot="twitter-post-card"
        className={cn(
          "w-md max-w-full rounded-[22px] bg-white p-5 font-sans select-none",
          "shadow-[0_18px_42px_-16px_rgba(15,23,42,0.11),0_4px_12px_-3px_rgba(15,23,42,0.05),0_1px_2px_rgba(15,23,42,0.03)]",
          className,
        )}
        {...props}
      >
        <div data-slot="twitter-post-card-header" className="flex gap-3.5">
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
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 flex-wrap items-baseline gap-x-1.5">
                <span
                  title={username}
                  className="truncate text-[14px] font-semibold tracking-[-0.015em] text-neutral-900"
                >
                  {username}
                </span>

                <span
                  title={handle}
                  className="truncate text-[12.5px] text-neutral-400"
                >
                  {handle} · {timestamp}
                </span>
              </div>

              <button
                type="button"
                aria-label="More options"
                className="-mr-1.5 flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-neutral-400 transition-colors duration-150 hover:bg-neutral-100 hover:text-neutral-700 focus-visible:outline-none"
              >
                {menuIcon ?? <EllipsisDuotoneIcon className="h-4 w-4" />}
              </button>
            </div>

            <p
              data-slot="twitter-post-card-content"
              className="mt-1.5 text-[14px] leading-[1.56] text-neutral-800"
            >
              {content}{" "}
              <span className="font-normal text-sky-500">{hashtags}</span>
            </p>

            <div
              data-slot="twitter-post-card-actions"
              className="mt-3.5 -ml-2 flex max-w-[320px] items-center justify-between text-neutral-400"
            >
              {/* Comment */}
              <button
                type="button"
                aria-label={`Comment on post from ${username}`}
                onClick={onComment}
                className="group flex cursor-pointer items-center gap-1 transition-[color,opacity] duration-200 hover:text-sky-500 focus-visible:outline-none active:opacity-75"
              >
                <span className="flex size-8 items-center justify-center rounded-full transition-colors duration-200 group-hover:bg-sky-500/[0.09]">
                  {commentIcon ?? <CommentDuotoneIcon className="h-4 w-4" />}
                </span>
                <span className="text-[12px] font-medium tabular-nums">
                  {comments.toLocaleString()}
                </span>
              </button>

              {/* Repost */}
              <button
                type="button"
                aria-label={`Repost post from ${username}`}
                aria-pressed={reposted}
                onClick={handleRepost}
                className={cn(
                  "group flex cursor-pointer items-center gap-1 transition-[color,opacity] duration-200 focus-visible:outline-none active:opacity-75",
                  reposted ? "text-emerald-600" : "hover:text-emerald-600",
                )}
              >
                <span className="flex size-8 items-center justify-center rounded-full transition-colors duration-200 group-hover:bg-emerald-500/[0.09]">
                  {repostIcon ?? (
                    <RepostDuotoneIcon
                      active={reposted}
                      className="h-[17px] w-[17px]"
                    />
                  )}
                </span>
                <MorphText
                  text={repostCount.toLocaleString()}
                  direction={reposted ? 1 : -1}
                  reducedMotion={reducedMotion}
                  className="text-[12px] font-medium tabular-nums"
                />
              </button>

              {/* Like */}
              <button
                type="button"
                aria-label={`Like post from ${username}`}
                aria-pressed={liked}
                onClick={handleLike}
                className={cn(
                  "group flex cursor-pointer items-center gap-1 transition-[color,opacity] duration-200 focus-visible:outline-none active:opacity-75",
                  liked ? "text-rose-500" : "hover:text-rose-500",
                )}
              >
                <span className="flex size-8 items-center justify-center rounded-full transition-colors duration-200 group-hover:bg-rose-500/[0.09]">
                  {likeIcon ?? (
                    <HeartDuotoneIcon active={liked} className="h-4 w-4" />
                  )}
                </span>
                <MorphText
                  text={likeCount.toLocaleString()}
                  direction={liked ? 1 : -1}
                  reducedMotion={reducedMotion}
                  className="text-[12px] font-medium tabular-nums"
                />
              </button>

              {/* Bookmark */}
              <button
                type="button"
                aria-label={`Save post from ${username}`}
                aria-pressed={bookmarked}
                onClick={handleBookmark}
                className={cn(
                  "flex size-8 cursor-pointer items-center justify-center rounded-full transition-[background-color,color,opacity] duration-200 focus-visible:outline-none active:opacity-75",
                  bookmarked
                    ? "text-sky-500 hover:bg-sky-500/[0.09]"
                    : "hover:bg-sky-500/[0.09] hover:text-sky-500",
                )}
              >
                {bookmarkIcon ?? (
                  <BookmarkDuotoneIcon
                    active={bookmarked}
                    className="h-4 w-4"
                  />
                )}
              </button>

              {/* Share */}
              <button
                type="button"
                aria-label={`Share post from ${username}`}
                onClick={onShare}
                className="flex size-8 cursor-pointer items-center justify-center rounded-full transition-[background-color,color,opacity] duration-200 hover:bg-sky-500/[0.09] hover:text-sky-500 focus-visible:outline-none active:opacity-75"
              >
                {shareIcon ?? <ShareUploadDuotoneIcon className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  },
);

TwitterPostCard.displayName = "TwitterPostCard";
