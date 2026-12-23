import type { ReactNode } from "react";

export function Heading({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <h1
      className={`font-sans text-xl leading-[1.2] font-normal tracking-tighter text-stone-900 md:text-2xl ${className}`}
    >
      {children}
    </h1>
  );
}
