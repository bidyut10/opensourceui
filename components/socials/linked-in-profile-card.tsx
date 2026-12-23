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

function UserPlusDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <circle
        cx="7.5"
        cy="6"
        r="2.65"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.35"
      />
      <path
        d="M3.25 14.5C3.25 12.25 5.15 10.75 7.5 10.75C9.85 10.75 11.75 12.25 11.75 14.5"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <path
        d="M13.75 6.5V10M12 8.25H15.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CheckAnimatedDuotoneIcon({
  reducedMotion,
  className,
}: {
  reducedMotion: boolean;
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
      <circle cx="9" cy="9" r="6.5" fill="currentColor" fillOpacity="0.18" />
      <motion.path
        d="M6.1 9.2L8.05 11.15L12 7.1"
        stroke="currentColor"
        strokeWidth="1.55"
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

function MessageDuotoneIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <rect
        x="2.5"
        y="4.25"
        width="13"
        height="9.5"
        rx="2.2"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="1.35"
      />
      <path
        d="M3.25 5.75L8.25 9.1C8.7 9.4 9.3 9.4 9.75 9.1L14.75 5.75"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export type LinkedInProfileCardProps = Readonly<
  {
    name?: string;
    headline?: string;
    location?: string;
    connections?: string | number;
    bio?: string;
    posts?: string | number;
    experience?: string;
    coverImage?: string;
    avatar?: string;
    coverImageAlt?: string;
    avatarAlt?: string;
    connectLabel?: string;
    messageLabel?: string;
    connectButton?: ReactNode;
    messageButton?: ReactNode;
    onConnect?: () => void;
    onMessage?: () => void;
  } & ComponentPropsWithoutRef<"div">
>;

// Production-ready LinkedIn Profile component — styled with Tailwind CSS.
export const LinkedInProfileCard = forwardRef<
  HTMLDivElement,
  LinkedInProfileCardProps
>(
  (
    {
      className,
      name = "Bidyut Kundu",
      headline = "Software Developer at OpenSourceUI",
      location = "West Bengal, India",
      connections = "500+",
      bio = "Passionate about open-source, minimal UI, and developer tools.",
      posts = 42,
      experience = "2.5yr",
      coverImage = "/images/background/background7.webp",
      avatar = "/images/avatars/profile-picture.webp",
      coverImageAlt = "LinkedIn cover image",
      avatarAlt = "Profile avatar",
      connectLabel = "Connect",
      messageLabel = "Message",
      connectButton,
      messageButton,
      onConnect,
      onMessage,
      ...props
    },
    ref,
  ) => {
    const [connected, setConnected] = useState(false);
    const reducedMotion = Boolean(useReducedMotion());

    const handleConnect = () => {
      setConnected((prev) => !prev);
      onConnect?.();
    };

    return (
      <div
        ref={ref}
        data-slot="linkedin-profile-card"
        className={cn(
          "w-72 max-w-full overflow-hidden rounded-[20px] bg-white font-sans select-none",
          "shadow-[0_18px_42px_-16px_rgba(15,23,42,0.11),0_4px_12px_-3px_rgba(15,23,42,0.05),0_1px_2px_rgba(15,23,42,0.03)]",
          className,
        )}
        {...props}
      >
        {/* Cover */}
        <div className="relative h-22 bg-neutral-100">
          <div className="relative h-full w-full overflow-hidden">
            <Image
              src={coverImage}
              alt={coverImageAlt}
              fill
              className="object-cover"
              sizes="288px"
            />
          </div>

          {/* Avatar */}
          <div className="absolute -bottom-8 left-4 z-10 h-16 w-16 overflow-hidden rounded-full bg-neutral-900 shadow-[0_6px_16px_-4px_rgba(15,23,42,0.2)] ring-4 ring-white">
            <Image
              src={avatar}
              alt={avatarAlt}
              fill
              sizes="64px"
              className="object-cover"
            />
          </div>
        </div>

        <div className="px-4 pt-10 pb-4">
          {/* Name */}
          <h4
            title={name}
            className="truncate text-[15px] leading-snug font-semibold tracking-[-0.015em] text-neutral-900"
          >
            {name}
          </h4>

          {/* Headline */}
          <p
            title={headline}
            className="mt-0.5 truncate text-[12px] leading-snug text-neutral-600"
          >
            {headline}
          </p>

          {/* Location + connections */}
          <p className="mt-1 truncate text-[11.5px] text-neutral-400">
            {location} · {connections} connections
          </p>

          {/* Bio */}
          <p
            title={bio}
            className="mt-2.5 text-[12.5px] leading-[1.52] text-neutral-600"
          >
            {bio}
          </p>

          <div className="mt-4 flex gap-2">
            {connectButton ?? (
              <button
                type="button"
                aria-label={`Connect with ${name}`}
                aria-pressed={connected}
                onClick={handleConnect}
                className={cn(
                  "grid h-8 flex-1 cursor-pointer place-items-center overflow-hidden rounded-full text-[12px] font-medium transition-[background-color,color,opacity] duration-250 focus-visible:outline-none active:opacity-85",
                  connected
                    ? "bg-[#F3F2EE] text-neutral-800 hover:bg-[#EAE8E2]"
                    : "bg-neutral-900 text-white hover:bg-neutral-800",
                )}
              >
                <AnimatePresence mode="sync" initial={false}>
                  {connected ? (
                    <motion.span
                      key="pending"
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
                      className="col-start-1 row-start-1 flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <CheckAnimatedDuotoneIcon
                        reducedMotion={reducedMotion}
                        className="h-3.5 w-3.5 text-emerald-600"
                      />
                      <span>Pending</span>
                    </motion.span>
                  ) : (
                    <motion.span
                      key="connect"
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
                      className="col-start-1 row-start-1 flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <UserPlusDuotoneIcon className="h-3.5 w-3.5" />
                      <span>{connectLabel}</span>
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            )}

            {messageButton ?? (
              <button
                type="button"
                aria-label={`Message ${name}`}
                onClick={onMessage}
                className="group flex h-8 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#F4F3EF] text-[12px] font-medium text-neutral-700 transition-[background-color,color,opacity] duration-200 hover:bg-[#EAE8E2] hover:text-neutral-950 focus-visible:outline-none active:opacity-80"
              >
                <MessageDuotoneIcon className="h-3.5 w-3.5 text-neutral-500 transition-colors duration-200 group-hover:text-neutral-900" />
                <span>{messageLabel}</span>
              </button>
            )}
          </div>
        </div>

        <div aria-hidden="true" className="h-px bg-neutral-100" />

        {/* Stats */}
        <div className="grid grid-cols-3 px-4 py-3 text-center">
          <div>
            <p className="text-[13.5px] font-semibold tracking-[-0.01em] text-neutral-900 tabular-nums">
              {posts}
            </p>
            <p className="mt-0.5 text-[10px] font-medium tracking-[0.04em] text-neutral-400 uppercase">
              Posts
            </p>
          </div>

          <div>
            <p className="text-[13.5px] font-semibold tracking-[-0.01em] text-neutral-900 tabular-nums">
              {connections}
            </p>
            <p className="mt-0.5 text-[10px] font-medium tracking-[0.04em] text-neutral-400 uppercase">
              Connections
            </p>
          </div>

          <div>
            <p className="text-[13.5px] font-semibold tracking-[-0.01em] text-neutral-900 tabular-nums">
              {experience}
            </p>
            <p className="mt-0.5 text-[10px] font-medium tracking-[0.04em] text-neutral-400 uppercase">
              Experience
            </p>
          </div>
        </div>
      </div>
    );
  },
);

LinkedInProfileCard.displayName = "LinkedInProfileCard";
