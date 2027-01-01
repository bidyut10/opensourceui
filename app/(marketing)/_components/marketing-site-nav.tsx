"use client";

import { useEffect, useState, type MouseEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react";

import { GithubRepoLink } from "@/app/_shared/github-repo-link";
import { Tooltip } from "@/app/_shared/tooltip";
import { LogoIcon } from "@/app/(marketing)/_components/logo";
import { Button } from "@/components/buttons/glossy-action-button";
import { siteConfig } from "@/lib/site";

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

const PILL_SPRING = {
  type: "spring",
  stiffness: 260,
  damping: 30,
  mass: 0.9,
} as const;

export function MarketingSiteNav() {
  const pathname = usePathname();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);

  const handleLogoClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (pathname !== "/") return;
    event.preventDefault();
    if (window.scrollY <= 0) return;

    if (prefersReducedMotion) {
      window.scrollTo(0, 0);
      return;
    }

    animate(window.scrollY, 0, {
      duration: 0.75,
      ease: EASE_OUT_EXPO,
      onUpdate: (latest) => window.scrollTo(0, latest),
    });
  };

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setScrolled(window.scrollY > 56);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useMotionValueEvent(scrollY, "change", (latest) => {
    if (!scrolled && latest > 56) {
      setScrolled(true);
    } else if (scrolled && latest < 32) {
      setScrolled(false);
    }
  });

  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-50 w-full px-4 sm:px-6">
      <motion.nav
        aria-label="Primary"
        initial={false}
        animate={{
          // max-w-7xl (1280px) at top -> max-w-xl (576px) while scrolled
          maxWidth: scrolled ? 576 : 1280,
          height: scrolled ? 48 : 54,
          y: scrolled ? 4 : 0,
          paddingLeft: scrolled ? 8 : 0,
          paddingRight: scrolled ? 8 : 0,
        }}
        transition={prefersReducedMotion ? { duration: 0.01 } : PILL_SPRING}
        className={`pointer-events-auto mx-auto flex w-full items-center justify-between rounded-2xl transition-[background-color,box-shadow,backdrop-filter] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          scrolled
            ? "bg-white/75 shadow-[0_10px_30px_-14px_rgba(24,24,27,0.12)] backdrop-blur-md"
            : "bg-transparent shadow-none"
        }`}
      >
        {/* Left: Logo mark + smoothly collapsing wordmark on scroll */}
        <Link
          href="/"
          onClick={handleLogoClick}
          aria-label="Opensource UI home"
          className="inline-flex shrink-0 cursor-pointer items-center rounded-lg px-1 py-1"
        >
          <motion.span
            initial={false}
            animate={{ scale: scrolled ? 0.94 : 1 }}
            transition={prefersReducedMotion ? { duration: 0.01 } : PILL_SPRING}
            className="inline-flex shrink-0"
          >
            <LogoIcon className="size-6 shrink-0" />
          </motion.span>

          <motion.span
            initial={false}
            animate={
              scrolled
                ? {
                    width: 0,
                    opacity: 0,
                    x: -6,
                    filter: prefersReducedMotion ? "blur(0px)" : "blur(4px)",
                  }
                : {
                    width: "auto",
                    opacity: 1,
                    x: 0,
                    filter: "blur(0px)",
                  }
            }
            transition={
              prefersReducedMotion
                ? { duration: 0.01 }
                : { duration: 0.3, ease: EASE_OUT_EXPO }
            }
            aria-hidden={scrolled}
            className="inline-block overflow-hidden pl-2 font-sans text-lg font-medium tracking-tighter whitespace-nowrap text-stone-900"
          >
            {`${siteConfig.displayName}`}
          </motion.span>
        </Link>

        {/* Right: Single shared grid cell — GitHub & CTA trade places with scroll momentum */}
        <div className="grid shrink-0 items-center justify-items-end">
          <AnimatePresence initial={false}>
            {scrolled ? (
              <motion.div
                key="nav-browse-cta"
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : {
                        opacity: 0,
                        y: 9,
                        scale: 0.96,
                        filter: "blur(4px)",
                      }
                }
                animate={{
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  filter: "blur(0px)",
                }}
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : {
                        opacity: 0,
                        y: 9,
                        scale: 0.96,
                        filter: "blur(4px)",
                        transition: { duration: 0.2, ease: EASE_OUT_EXPO },
                      }
                }
                transition={
                  prefersReducedMotion
                    ? { duration: 0.01 }
                    : { duration: 0.34, delay: 0.04, ease: EASE_OUT_EXPO }
                }
                className="col-start-1 row-start-1"
              >
                <Button
                  href="/components"
                  variant="secondary"
                  size="sm"
                  withArrow
                  className="shadow-none hover:shadow-none"
                >
                  Browse Components
                </Button>
              </motion.div>
            ) : (
              <motion.div
                key="nav-github-link"
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : {
                        opacity: 0,
                        y: -9,
                        scale: 0.96,
                        filter: "blur(4px)",
                      }
                }
                animate={{
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  filter: "blur(0px)",
                }}
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : {
                        opacity: 0,
                        y: -9,
                        scale: 0.96,
                        filter: "blur(4px)",
                        transition: { duration: 0.2, ease: EASE_OUT_EXPO },
                      }
                }
                transition={
                  prefersReducedMotion
                    ? { duration: 0.01 }
                    : { duration: 0.34, delay: 0.04, ease: EASE_OUT_EXPO }
                }
                className="col-start-1 row-start-1"
              >
                <Tooltip label="Star on GitHub" side="bottom">
                  <GithubRepoLink />
                </Tooltip>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.nav>
    </header>
  );
}
