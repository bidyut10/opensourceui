import { ShimmerLoadingText } from "@/components/system/loaders/page-loader-overlay";

export default function MarketingLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading page"
      className="flex min-h-screen w-full flex-1 items-center justify-center bg-white"
    >
      <ShimmerLoadingText />
    </div>
  );
}
