import { Github } from "@/icons/brands/github";
import { Sentry } from "@/icons/brands/sentry";
import { Vercel } from "@/icons/brands/vercel";
import { siteConfig } from "@/lib/site";

const DEMO_BRAND = "Your brand";
const DEMO_LINE = "Short product line goes here";

/** Placement previews — demo-only labels, nothing clickable. */
export function SponsorPlacementPreviews() {
  return (
    <div className="mt-10 space-y-8">
      <div>
        <p className="font-sans text-sm font-semibold text-stone-900">
          Silver · GitHub README
        </p>
        <p className="mt-1 text-sm tracking-tight text-stone-500">
          Your name in the repo sponsors list.
        </p>
        <div className="mt-4 overflow-hidden rounded-2xl bg-[#0d1117]">
          <div className="flex items-center gap-2 bg-white/[0.04] px-4 py-2.5">
            <Github size={14} className="text-neutral-400" aria-hidden />
            <span className="font-mono text-[11px] text-neutral-400">
              {siteConfig.name}/opensourceui · README.md
            </span>
          </div>
          <div className="space-y-2 px-4 py-4 font-mono text-[12px] leading-relaxed text-neutral-300">
            <p className="text-neutral-500">## Sponsors</p>
            <p>
              <span className="text-neutral-500">- </span>
              <span className="text-neutral-200">{DEMO_BRAND}</span>
              <span className="text-neutral-500">
                {" "}
                — thanks for supporting the project
              </span>
            </p>
          </div>
        </div>
      </div>

      <div>
        <p className="font-sans text-sm font-semibold text-stone-900">
          Gold · Homepage &amp; Components Bar
        </p>
        <p className="mt-1 text-sm tracking-tight text-stone-500">
          Your logo chip beside Vercel &amp; Sentry in the hero and components
          top bar — plus Silver.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2.5 rounded-2xl bg-stone-100/65 p-4">
          <span className="text-xs tracking-tight text-stone-400">
            Sponsored by
          </span>
          <span className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-white px-3 text-[13px] font-medium tracking-tight text-stone-800">
            <Vercel size={12} aria-hidden />
            Vercel
          </span>
          <span className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-white px-3 text-[13px] font-medium tracking-tight text-stone-800">
            <Sentry size={14} aria-hidden />
            Sentry
          </span>
          <span className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-linear-to-r from-[#3982FE] to-[#0026ff] px-3 text-[13px] font-medium tracking-tight text-white">
            <span className="size-2 rounded-full bg-white/85" aria-hidden />
            {DEMO_BRAND}
          </span>
        </div>
      </div>

      <div>
        <p className="font-sans text-sm font-semibold text-stone-900">
          Platinum · Docs Sidebar
        </p>
        <p className="mt-1 text-sm tracking-tight text-stone-500">
          Featured inside the collapsible components sidebar across every
          component page — plus Gold and Silver.
        </p>
        <div className="mt-4 flex overflow-hidden rounded-2xl bg-stone-100/65 p-2">
          <div className="flex w-52 shrink-0 flex-col justify-between rounded-xl bg-stone-50 p-3">
            <div className="space-y-2">
              <div className="h-6 w-full rounded-lg bg-white" />
              <div className="space-y-1.5 pt-1">
                <div className="h-2 w-20 rounded-full bg-stone-200/80" />
                <div className="h-2 w-28 rounded-full bg-stone-200/60" />
                <div className="h-2 w-24 rounded-full bg-stone-200/60" />
              </div>
            </div>

            <div className="mt-4 rounded-xl bg-white p-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-sans text-[10px] font-medium text-stone-400">
                  Sponsor
                </span>
                <span className="rounded-full bg-linear-to-r from-[#3982FE] to-[#0026ff] px-2 py-px font-sans text-[9px] font-medium text-white">
                  Platinum
                </span>
              </div>
              <p className="mt-1.5 font-sans text-xs font-semibold tracking-tight text-stone-900">
                {DEMO_BRAND}
              </p>
              <p className="mt-0.5 font-sans text-[11px] leading-snug text-stone-500">
                {DEMO_LINE}
              </p>
            </div>
          </div>

          <div className="hidden min-w-0 flex-1 items-center justify-center rounded-xl bg-white p-6 md:flex">
            <div className="h-24 w-40 rounded-xl bg-stone-50" />
          </div>
        </div>
      </div>
    </div>
  );
}
