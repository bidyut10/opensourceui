import { cn } from "@/lib/cn";

export function ShowcaseNewBadge({
  className,
}: Readonly<{ className?: string }>) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-md bg-linear-to-b from-[#4F92FF] via-[#3982FE] to-[#256AE8] px-1.5 py-0.5 font-sans text-[10px] leading-none font-medium tracking-tight text-white shadow-[0_1px_2px_rgba(37,106,232,0.22)] inset-ring inset-ring-white/20",
        className,
      )}
    >
      New
    </span>
  );
}
