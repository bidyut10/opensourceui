import type { ReactNode } from "react";
import Link from "next/link";

import { LogoIcon } from "@/app/(marketing)/_components/logo";
import { PixelFadeBackground } from "@/components/background/pixel-fade-background";

type StatusPageShellProps = Readonly<{
  mark: string;
  title: ReactNode;
  description: string;
  actions: ReactNode;
  showLogo?: boolean;
}>;

export function StatusPageShell({
  mark,
  title,
  description,
  actions,
  showLogo = true,
}: StatusPageShellProps) {
  return (
    <div className="relative flex min-h-dvh w-full min-w-0 flex-col overflow-hidden bg-white selection:bg-neutral-800 selection:text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[55vh] overflow-hidden select-none"
      >
        <PixelFadeBackground fadeFrom="top" fadeSpan={0.48} />
      </div>

      <div className="relative z-10 flex w-full flex-1 flex-col items-center justify-center px-6 py-16 md:px-4">
        <div className="w-full max-w-2xl text-center">
          {showLogo ? (
            <Link
              href="/"
              aria-label="Opensource UI home"
              className="mx-auto mb-6 inline-flex items-center justify-center"
            >
              <LogoIcon className="size-7 shrink-0" />
            </Link>
          ) : null}
          <p className="sr-only">{mark}</p>
          <h1 className="font-sans text-2xl leading-[1.2] font-normal tracking-tighter text-pretty text-stone-900 md:text-3xl">
            {title}
          </h1>
          <p className="mx-auto mt-2.5 max-w-sm font-sans text-sm leading-relaxed font-normal tracking-tight text-pretty text-stone-500">
            {description}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-5">
            {actions}
          </div>
        </div>
      </div>
    </div>
  );
}

export const statusLinkClassName =
  "cursor-pointer font-sans text-sm font-medium text-stone-900 underline decoration-stone-300 underline-offset-4 transition-colors hover:text-[#3982FE] hover:decoration-[#3982FE]/50";

export const statusMutedLinkClassName =
  "cursor-pointer font-sans text-sm font-normal text-stone-500 underline decoration-stone-200 underline-offset-4 transition-colors hover:text-stone-900 hover:decoration-stone-400";
