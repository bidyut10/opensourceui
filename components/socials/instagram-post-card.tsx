"use client";

import {
  forwardRef,
  useEffect,
  useRef,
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

function PaperPlaneDuotoneIcon(props: SVGProps<SVGSVGElement>) {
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
        d="M5.25 4.25C5.25 3.42 5.92 2.75 6.75 2.75H13.25C14.08 2.75 14.75 3.42 14.75 4.25V16.95C14.75 17.46 14.16 17.74 13.76 17.42L10.35 14.72Q10 14.45 9.65 14.72L6.24 17.42C5.84 17.74 5.25 17.46 5.25 16.95V4.25Z"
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

export type InstagramPostCardProps = Readonly<
  {
    username?: string;
    location?: string;
    likes?: number;
    caption?: string;
    hashtags?: string;
    timestamp?: string;
    avatar?: string;
    postImage?: string;
    avatarAlt?: string;
    imageAlt?: string;
    imagePriority?: boolean;
    likeIcon?: ReactNode;
    commentIcon?: ReactNode;
    shareIcon?: ReactNode;
    bookmarkIcon?: ReactNode;
    onLike?: () => void;
    onComment?: () => void;
    onShare?: () => void;
    onBookmark?: () => void;
  } & ComponentPropsWithoutRef<"div">
>;

// Production-ready Instagram Post component — styled with Tailwind CSS.
export const InstagramPostCard = forwardRef<
  HTMLDivElement,
  InstagramPostCardProps
>(
  (
    {
      className,
      username = "bidyut.dev",
      location = "West Bengal, India",
      likes = 1204,
      caption = "New card UI drop. Minimal, clean, and open-source.",
      hashtags = "#uidesign #reactjs #webdev",
      timestamp = "2 hours ago",
      avatar = "/images/avatars/profile-picture.webp",
      postImage = "/images/background/background7.webp",
      avatarAlt = "User avatar",
      imageAlt = "Instagram post image",
      imagePriority = false,
      likeIcon,
      commentIcon,
      shareIcon,
      bookmarkIcon,
      onLike,
      onComment,
      onShare,
      onBookmark,
      ...props
    },
    ref,
  ) => {
    const [liked, setLiked] = useState(false);
    const [saved, setSaved] = useState(false);
    const [heartOverlayKey, setHeartOverlayKey] = useState(0);
    const [showHeartOverlay, setShowHeartOverlay] = useState(false);
    const overlayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const reducedMotion = Boolean(useReducedMotion());

    const likeCount = likes + (liked ? 1 : 0);

    useEffect(() => {
      return () => {
        if (overlayTimerRef.current !== null) {
          clearTimeout(overlayTimerRef.current);
        }
      };
    }, []);

    const handleLike = () => {
      setLiked((prev) => !prev);
      onLike?.();
    };

    const handleImageDoubleClick = () => {
      if (!liked) {
        setLiked(true);
        onLike?.();
      }
      setHeartOverlayKey((prev) => prev + 1);
      setShowHeartOverlay(true);
      if (overlayTimerRef.current !== null) {
        clearTimeout(overlayTimerRef.current);
      }
      overlayTimerRef.current = setTimeout(() => {
        setShowHeartOverlay(false);
        overlayTimerRef.current = null;
      }, 580);
    };

    const handleBookmark = () => {
      setSaved((prev) => !prev);
      onBookmark?.();
    };

    return (
      <div
        ref={ref}
        data-slot="instagram-post-card"
        className={cn(
          "w-xs max-w-full overflow-hidden rounded-[20px] bg-white font-sans select-none",
          "shadow-[0_18px_42px_-16px_rgba(15,23,42,0.11),0_4px_12px_-3px_rgba(15,23,42,0.05),0_1px_2px_rgba(15,23,42,0.03)]",
          className,
        )}
        {...props}
      >
        {/* Profile header */}
        <div
          data-slot="instagram-post-card-header"
          className="flex items-center gap-2.5 px-3.5 py-3"
        >
          <div className="size-9 shrink-0 rounded-full bg-linear-to-tr from-amber-400 via-rose-500 to-violet-600 p-[2px]">
            <div className="h-full w-full rounded-full bg-white p-[1.5px]">
              <div className="relative h-full w-full overflow-hidden rounded-full bg-neutral-900">
                <Image
                  src={avatar}
                  alt={avatarAlt}
                  fill
                  sizes="32px"
                  className="object-cover"
                />
              </div>
            </div>
          </div>

          <div className="min-w-0 flex-1">
            <p
              title={username}
              className="truncate text-[13px] leading-tight font-semibold tracking-[-0.01em] text-neutral-900"
            >
              {username}
            </p>

            <p
              title={location}
              className="mt-0.5 truncate text-[11px] leading-tight text-neutral-400"
            >
              {location}
            </p>
          </div>

          <button
            type="button"
            aria-label="More options"
            className="-mr-1 flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-neutral-400 transition-colors duration-150 hover:bg-neutral-100 hover:text-neutral-700 focus-visible:outline-none"
          >
            <EllipsisDuotoneIcon className="h-4 w-4" />
          </button>
        </div>

        {/* Post image (double-click to like) */}
        <div
          onDoubleClick={handleImageDoubleClick}
          className="relative h-44 w-full cursor-pointer overflow-hidden bg-neutral-100"
        >
          <Image
            data-slot="instagram-post-card-image"
            src={postImage}
            alt={imageAlt}
            fill
            className="object-cover"
            sizes="320px"
            priority={imagePriority}
          />

          <AnimatePresence>
            {showHeartOverlay && (
              <motion.span
                key={heartOverlayKey}
                aria-hidden="true"
                initial={
                  reducedMotion
                    ? { opacity: 0.9 }
                    : { opacity: 0, filter: "blur(6px)" }
                }
                animate={{ opacity: 0.95, filter: "blur(0px)" }}
                exit={
                  reducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, filter: "blur(6px)" }
                }
                transition={{ duration: 0.24, ease: EASE_OUT }}
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
              >
                <HeartDuotoneIcon
                  active
                  className="h-12 w-12 text-white drop-shadow-[0_6px_18px_rgba(0,0,0,0.28)]"
                />
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        {/* Post content */}
        <div className="px-3.5 pt-3 pb-3.5">
          {/* Engagement actions */}
          <div
            data-slot="instagram-post-card-actions"
            className="mb-2.5 flex items-center justify-between"
          >
            <div className="flex items-center gap-3.5">
              <button
                type="button"
                aria-label={`Like post from ${username}`}
                aria-pressed={liked}
                onClick={handleLike}
                className={cn(
                  "flex cursor-pointer items-center justify-center transition-[color,opacity] duration-200 focus-visible:outline-none active:opacity-75",
                  liked
                    ? "text-rose-500"
                    : "text-neutral-700 hover:text-neutral-950",
                )}
              >
                {likeIcon ?? (
                  <HeartDuotoneIcon
                    active={liked}
                    className="h-[19px] w-[19px]"
                  />
                )}
              </button>

              <button
                type="button"
                aria-label={`Comment on post from ${username}`}
                onClick={onComment}
                className="flex cursor-pointer items-center justify-center text-neutral-700 transition-[color,opacity] duration-200 hover:text-neutral-950 focus-visible:outline-none active:opacity-75"
              >
                {commentIcon ?? (
                  <CommentDuotoneIcon className="h-[19px] w-[19px]" />
                )}
              </button>

              <button
                type="button"
                aria-label={`Share post from ${username}`}
                onClick={onShare}
                className="flex cursor-pointer items-center justify-center text-neutral-700 transition-[color,opacity] duration-200 hover:text-neutral-950 focus-visible:outline-none active:opacity-75"
              >
                {shareIcon ?? (
                  <PaperPlaneDuotoneIcon className="h-[19px] w-[19px]" />
                )}
              </button>
            </div>

            <button
              type="button"
              aria-label={`Save post from ${username}`}
              aria-pressed={saved}
              onClick={handleBookmark}
              className={cn(
                "flex cursor-pointer items-center justify-center transition-[color,opacity] duration-200 focus-visible:outline-none active:opacity-75",
                saved
                  ? "text-neutral-950"
                  : "text-neutral-700 hover:text-neutral-950",
              )}
            >
              {bookmarkIcon ?? (
                <BookmarkDuotoneIcon
                  active={saved}
                  className="h-[19px] w-[19px]"
                />
              )}
            </button>
          </div>

          <p className="mb-1.5 flex items-center gap-1 text-[12.5px] font-semibold tracking-[-0.01em] text-neutral-900">
            <MorphText
              text={likeCount.toLocaleString("en-US")}
              direction={liked ? 1 : -1}
              reducedMotion={reducedMotion}
              className="tabular-nums"
            />
            <span>likes</span>
          </p>

          <p className="text-[12.5px] leading-[1.52] text-neutral-700">
            <span className="font-semibold text-neutral-900">{username}</span>{" "}
            {caption} <span className="text-sky-600">{hashtags}</span>
          </p>

          <p className="mt-1.5 text-[10.5px] tracking-[0.03em] text-neutral-400 uppercase">
            {timestamp}
          </p>
        </div>
      </div>
    );
  },
);

InstagramPostCard.displayName = "InstagramPostCard";
