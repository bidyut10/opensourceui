const SKELETON_CARDS = [0, 1, 2, 3] as const;

export default function TemplatesIndexLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading templates"
      className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-white"
    >
      {/* Top navbar skeleton */}
      <div className="mx-auto flex h-14 w-full max-w-7xl shrink-0 items-center justify-between px-4 md:px-6">
        <div className="h-6 w-32 animate-pulse rounded-lg bg-stone-100" />
        <div className="flex items-center gap-2">
          <div className="hidden h-9 w-28 animate-pulse rounded-xl bg-stone-100 md:block" />
          <div className="h-9 w-36 animate-pulse rounded-xl bg-stone-100" />
          <div className="h-9 w-32 animate-pulse rounded-xl bg-stone-200/70" />
        </div>
      </div>

      {/* Main 2-col grid skeleton */}
      <div className="mx-auto w-full max-w-7xl flex-1 overflow-hidden px-4 pt-10 pb-24 md:px-6 md:pt-14">
        <div className="h-7 w-40 animate-pulse rounded-lg bg-stone-100" />

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          {SKELETON_CARDS.map((card) => (
            <div
              key={card}
              className="flex flex-col overflow-hidden rounded-3xl bg-stone-100/70 p-2"
            >
              <div className="flex flex-1 flex-col rounded-[18px] bg-white p-3 md:p-4">
                <div className="relative aspect-16/10 w-full overflow-hidden rounded-2xl bg-stone-100">
                  <div
                    aria-hidden
                    className="animate-shimmer-sweep pointer-events-none absolute inset-0 bg-linear-to-r from-transparent via-white/80 to-transparent"
                  />
                </div>
                <div className="flex items-center justify-between gap-4 px-2 pt-4 pb-1">
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="h-5 w-36 animate-pulse rounded bg-stone-200/75" />
                    <div className="h-3.5 w-56 animate-pulse rounded bg-stone-200/50" />
                  </div>
                  <div className="size-5 shrink-0 animate-pulse rounded-full bg-stone-200/60" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
