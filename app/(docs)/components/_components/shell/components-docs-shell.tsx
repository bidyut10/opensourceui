import { Suspense, type ReactNode } from "react";

import type { ShowcaseNavCategoryGroup } from "@/lib/showcase";

import { DocsShellClient } from "./docs-shell-client";

type ComponentsDocsShellProps = Readonly<{
  categories: ShowcaseNavCategoryGroup[];
  children: ReactNode;
}>;

function DocsShellFallback() {
  return (
    <div className="flex h-dvh w-full min-w-0 overflow-hidden bg-white">
      <div className="min-h-0 min-w-0 flex-1" />
    </div>
  );
}

export function ComponentsDocsShell({
  categories,
  children,
}: ComponentsDocsShellProps) {
  return (
    <Suspense fallback={<DocsShellFallback />}>
      <DocsShellClient categories={categories}>{children}</DocsShellClient>
    </Suspense>
  );
}
