const SKELETON_CARDS = [0, 1, 2, 3, 4, 5] as const;

export default function ComponentsIndexLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading components"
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

      {/* Main grid skeleton */}
      <div className="mx-auto w-full max-w-7xl flex-1 overflow-hidden px-4 pt-6 pb-28 md:px-6 md:pt-8">
        <div className="h-7 w-40 animate-pulse rounded-lg bg-stone-100" />

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {SKELETON_CARDS.map((card) => (
            <div
              key={card}
              className="flex flex-col overflow-hidden rounded-2xl bg-stone-100/60 p-2"
            >
              <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-white">
                <div
                  aria-hidden
                  className="absolute inset-0 opacity-70"
                  style={{
                    backgroundImage:
                      "radial-gradient(rgba(120,113,108,0.18) 1px, transparent 1px)",
                    backgroundSize: "10px 10px",
                    maskImage:
                      "radial-gradient(circle at center, #000 30%, transparent 82%)",
                    WebkitMaskImage:
                      "radial-gradient(circle at center, #000 30%, transparent 82%)",
                  }}
                />
                <div
                  aria-hidden
                  className="animate-shimmer-sweep pointer-events-none absolute inset-0 bg-linear-to-r from-transparent via-white/85 to-transparent"
                />
              </div>

              <div className="flex items-center justify-between gap-2 px-2.5 pt-3 pb-1.5">
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="h-3.5 w-28 animate-pulse rounded bg-stone-200/75" />
                  <div className="h-3 w-16 animate-pulse rounded bg-stone-200/50" />
                </div>
                <div className="size-5 shrink-0 animate-pulse rounded-full bg-stone-200/60" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Sticky bottom bar skeleton */}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-3 md:px-6">
        <div className="flex w-full max-w-2xl items-center gap-1.5 rounded-2xl bg-white/75 p-1.5 shadow-[0_12px_36px_-8px_rgba(0,0,0,0.1)] backdrop-blur-xl">
          <div className="h-9 flex-1 animate-pulse rounded-xl bg-stone-100" />
          <div className="h-9 w-20 animate-pulse rounded-xl bg-stone-100" />
          <div className="h-9 w-16 animate-pulse rounded-xl bg-stone-100" />
        </div>
      </div>
    </div>
  );
}
