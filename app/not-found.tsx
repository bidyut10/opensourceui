import Link from "next/link";

import { LogoIcon } from "@/app/(marketing)/_components/logo";
import {
  StatusPageShell,
  statusLinkClassName,
  statusMutedLinkClassName,
} from "@/app/_shared/status-page-shell";

export default function NotFound() {
  return (
    <main id="main-content" className="flex min-h-full flex-1 flex-col">
      <StatusPageShell
        mark="404"
        showLogo={false}
        title={
          <span className="inline-flex items-center justify-center">
            Page n
            <LogoIcon className="mx-0.5 inline-flex size-5 shrink-0 translate-y-[1px] md:size-6" />
            t found
          </span>
        }
        description="That link doesn’t go anywhere. Head home, or browse components and templates."
        actions={
          <>
            <Link href="/" className={statusLinkClassName}>
              Home
            </Link>
            <Link href="/components" className={statusMutedLinkClassName}>
              Components
            </Link>
            <Link href="/templates" className={statusMutedLinkClassName}>
              Templates
            </Link>
          </>
        }
      />
    </main>
  );
}
