import { ShimmerLoadingText } from "@/components/system/loaders/page-loader-overlay";

export default function ComponentLoading() {
  return (
    <div className="flex min-h-0 flex-1 overflow-hidden">
      <main
        aria-busy="true"
        aria-label="Loading component"
        className="flex min-h-0 min-w-0 flex-1 items-center justify-center bg-white p-4 md:p-8"
      >
        <ShimmerLoadingText />
      </main>
    </div>
  );
}
