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

function MapPinDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M9 15.5C9 15.5 14 11.2 14 7.5C14 4.74 11.76 2.5 9 2.5C6.24 2.5 4 4.74 4 7.5C4 11.2 9 15.5 9 15.5Z"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <circle
        cx="9"
        cy="7.5"
        r="1.75"
        fill="white"
        stroke="currentColor"
        strokeWidth="1.3"
      />
    </svg>
  );
}

function GlobeDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <circle
        cx="9"
        cy="9"
        r="6.25"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.35"
      />
      <ellipse
        cx="9"
        cy="9"
        rx="2.85"
        ry="6.25"
        stroke="currentColor"
        strokeWidth="1.25"
      />
      <path
        d="M3.1 9H14.9"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CheckAnimatedIcon({
  reducedMotion,
  className,
}: {
  reducedMotion: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <motion.path
        d="M3.25 7.35L5.75 9.85L10.75 4.5"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{
          duration: reducedMotion ? 0 : 0.28,
          delay: reducedMotion ? 0 : 0.05,
          ease: EASE_OUT,
        }}
      />
    </svg>
  );
}

export type TwitterProfileCardProps = Readonly<
  {
    name?: string;
    username?: string;
    bio?: string;
    location?: string;
    website?: string;
    following?: string | number;
    followers?: string | number;
    coverImage?: string;
    avatar?: string;
    coverImageAlt?: string;
    avatarAlt?: string;
    followLabel?: string;
    locationIcon?: ReactNode;
    websiteIcon?: ReactNode;
    followButton?: ReactNode;
    onFollow?: () => void;
  } & ComponentPropsWithoutRef<"div">
>;

// Production-ready Twitter Profile component — styled with Tailwind CSS.
export const TwitterProfileCard = forwardRef<
  HTMLDivElement,
  TwitterProfileCardProps
>(
  (
    {
      className,
      name = "Bidyut Kundu",
      username = "@bidyutkundu",
      bio = "Building things on the web · Minimalism enthusiast · Open-source",
      location = "West Bengal",
      website = "opensourceui.in",
      following = 320,
      followers = "1.2K",
      coverImage = "/images/background/background7.webp",
      avatar = "/images/avatars/profile-picture.webp",
      coverImageAlt = "Profile cover image",
      avatarAlt = "Profile avatar",
      followLabel = "Follow",
      locationIcon,
      websiteIcon,
      followButton,
      onFollow,
      ...props
    },
    ref,
  ) => {
    const [followed, setFollowed] = useState(false);
    const reducedMotion = Boolean(useReducedMotion());

    const handleFollow = () => {
      setFollowed((prev) => !prev);
      onFollow?.();
    };

    const displayFollowers =
      typeof followers === "number"
        ? (followers + (followed ? 1 : 0)).toLocaleString()
        : followers;

    return (
      <div
        ref={ref}
        data-slot="twitter-profile-card"
        className={cn(
          "w-72 max-w-full overflow-hidden rounded-[22px] bg-white font-sans select-none",
          "shadow-[0_18px_42px_-16px_rgba(15,23,42,0.11),0_4px_12px_-3px_rgba(15,23,42,0.05),0_1px_2px_rgba(15,23,42,0.03)]",
          className,
        )}
        {...props}
      >
        {/* Cover image */}
        <div
          data-slot="twitter-profile-card-cover"
          className="relative h-24 bg-neutral-100"
        >
          <div className="relative h-full w-full overflow-hidden">
            <Image
              src={coverImage}
              alt={coverImageAlt}
              fill
              className="object-cover"
              sizes="288px"
            />
          </div>

          {/* Profile avatar */}
          <div className="absolute -bottom-8 left-5 z-10 h-16 w-16 overflow-hidden rounded-full bg-neutral-900 shadow-[0_6px_16px_-4px_rgba(15,23,42,0.2)] ring-4 ring-white">
            <Image
              src={avatar}
              alt={avatarAlt}
              fill
              sizes="64px"
              className="object-cover"
            />
          </div>
        </div>

        <div
          data-slot="twitter-profile-card-content"
          className="px-5 pt-11 pb-5"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p
                title={name}
                className="truncate text-[15.5px] leading-snug font-semibold tracking-[-0.015em] text-neutral-900"
              >
                {name}
              </p>

              <p
                title={username}
                className="mt-0.5 truncate text-[12.5px] leading-tight text-neutral-400"
              >
                {username}
              </p>
            </div>

            {followButton ?? (
              <button
                type="button"
                aria-label={`Follow ${name}`}
                aria-pressed={followed}
                onClick={handleFollow}
                className={cn(
                  "grid h-7.5 min-w-[94px] shrink-0 cursor-pointer place-items-center overflow-hidden rounded-full px-3 text-[12px] leading-none font-medium transition-[background-color,color,opacity] duration-250 focus-visible:outline-none active:opacity-85",
                  followed
                    ? "bg-[#F3F2EE] text-neutral-800 hover:bg-[#EAE8E2]"
                    : "bg-neutral-900 text-white hover:bg-neutral-800",
                )}
              >
                <AnimatePresence mode="sync" initial={false}>
                  {followed ? (
                    <motion.span
                      key="following"
                      initial={
                        reducedMotion
                          ? false
                          : { opacity: 0, y: 5, filter: "blur(3px)" }
                      }
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      exit={
                        reducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, y: -5, filter: "blur(3px)" }
                      }
                      transition={{
                        duration: reducedMotion ? 0 : 0.24,
                        ease: EASE_OUT,
                      }}
                      className="col-start-1 row-start-1 flex items-center gap-1 whitespace-nowrap"
                    >
                      <CheckAnimatedIcon
                        reducedMotion={reducedMotion}
                        className="h-3 w-3 text-neutral-700"
                      />
                      <span>Following</span>
                    </motion.span>
                  ) : (
                    <motion.span
                      key="follow"
                      initial={
                        reducedMotion
                          ? false
                          : { opacity: 0, y: -5, filter: "blur(3px)" }
                      }
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      exit={
                        reducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, y: 5, filter: "blur(3px)" }
                      }
                      transition={{
                        duration: reducedMotion ? 0 : 0.24,
                        ease: EASE_OUT,
                      }}
                      className="col-start-1 row-start-1 whitespace-nowrap"
                    >
                      {followLabel}
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            )}
          </div>

          {/* Bio */}
          <p
            data-slot="twitter-profile-card-bio"
            title={bio}
            className="mt-3 text-[13px] leading-[1.52] text-neutral-700"
          >
            {bio}
          </p>

          {/* Profile details */}
          <div
            data-slot="twitter-profile-card-details"
            className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-neutral-500"
          >
            <span className="flex items-center gap-1.5">
              {locationIcon ?? (
                <MapPinDuotoneIcon className="h-3.5 w-3.5 shrink-0 text-neutral-400" />
              )}
              <span>{location}</span>
            </span>

            <span className="flex items-center gap-1.5 text-neutral-700">
              {websiteIcon ?? (
                <GlobeDuotoneIcon className="h-3.5 w-3.5 shrink-0 text-neutral-400" />
              )}
              <span>{website}</span>
            </span>
          </div>

          {/* Stats */}
          <div
            data-slot="twitter-profile-card-stats"
            className="mt-3.5 flex items-center gap-4 text-[12.5px] text-neutral-500"
          >
            <span className="tabular-nums">
              <b className="font-semibold text-neutral-900">
                {typeof following === "number"
                  ? following.toLocaleString()
                  : following}
              </b>{" "}
              Following
            </span>

            <span className="flex items-center gap-1 tabular-nums">
              <MorphText
                text={displayFollowers}
                direction={followed ? 1 : -1}
                reducedMotion={reducedMotion}
                className="font-semibold text-neutral-900 tabular-nums"
              />
              <span>Followers</span>
            </span>
          </div>
        </div>
      </div>
    );
  },
);

TwitterProfileCard.displayName = "TwitterProfileCard";
