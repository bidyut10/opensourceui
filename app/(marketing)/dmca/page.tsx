import type { Metadata } from "next";
import Link from "next/link";

import { MarketingSiteNav } from "@/app/(marketing)/_components/marketing-site-nav";
import { AdSlot } from "@/app/_shared/ads/ad-slot";
import { createPageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = createPageMetadata({
  title: `Copyright & DMCA | ${siteConfig.displayName}`,
  description: `Copyright ownership, protected materials, infringement reporting procedure, US DMCA Section 512, and Indian Copyright Act references for ${siteConfig.displayName}.`,
  path: "/dmca",
});

export default function DmcaPage() {
  const { author, displayName, url } = siteConfig;

  return (
    <div className="flex min-h-screen w-full min-w-0 flex-col overflow-x-hidden selection:bg-neutral-800 selection:text-white">
      <div className="flex w-full min-w-0 flex-1 flex-col items-center px-5 pt-4 pb-20 md:px-4">
        <article className="w-full max-w-xl">
          <MarketingSiteNav />

          <div className="mt-20">
            <h1 className="font-sans text-xl leading-[1.2] font-normal tracking-tighter text-stone-900 md:text-2xl">
              Copyright &amp; DMCA Policy
            </h1>
            <p className="mt-2 text-sm text-neutral-500">
              Intellectual property protection &amp; infringement reporting ·
              Last updated {siteConfig.lastUpdatedLabel}
            </p>
          </div>

          <div className="mt-8 space-y-6 text-sm leading-relaxed text-neutral-700">
            <section>
              <h2 className="font-medium tracking-tight text-stone-900">
                1. Copyright ownership
              </h2>
              <p className="mt-2">
                All original materials published on {displayName} ({url}) and
                its official repository are owned by {author.name} (
                {displayName}), except for third-party marks, external
                dependencies, and any earlier commits governed by prior license
                terms.
              </p>
              <p className="mt-2 text-neutral-500">
                Legal entity / service address:{" "}
                <span className="font-mono text-xs text-neutral-700">
                  [INSERT LEGAL ENTITY NAME AND PHYSICAL ADDRESS]
                </span>
              </p>
            </section>

            <section>
              <h2 className="font-medium tracking-tight text-stone-900">
                2. Protected original materials
              </h2>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>Original React, TypeScript, and Tailwind component code</li>
                <li>Website design, layout, and interactive page structure</li>
                <li>Documentation, usage guides, and original written copy</li>
                <li>Original SVG illustrations, icons, and visual assets</li>
                <li>{`${displayName} name, logo mark, and brand identity`}</li>
              </ul>
            </section>

            <section>
              <h2 className="font-medium tracking-tight text-stone-900">
                3. Examples of unauthorized copying
              </h2>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>
                  Republishing or redistributing the full repository or
                  component collection without permission
                </li>
                <li>
                  Selling paid UI kits, templates, or component bundles built
                  {`from ${displayName} materials`}
                </li>
                <li>
                  Using components in commercial, client, company, or SaaS
                  products without written permission (a breach of license
                  conditions and/or copyright infringement)
                </li>
                <li>
                  Removing attribution, rebranding, or claiming authorship of
                  {`original ${displayName} code or designs`}
                </li>
              </ul>
            </section>

            <section>
              <h2 className="font-medium tracking-tight text-stone-900">
                4. License breach vs. copyright infringement
              </h2>
              <p className="mt-2">
                Using individual components within the scope of our{" "}
                <Link
                  href="/license"
                  className="font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-2"
                >
                  Personal &amp; Non-Commercial License
                </Link>{" "}
                is permitted. Failing to provide attribution or using materials
                in prohibited commercial contexts breaches the license
                conditions, terminates permission, and may constitute copyright
                infringement.
              </p>
            </section>

            <section>
              <h2 className="font-medium tracking-tight text-stone-900">
                5. Submitting a copyright or takedown complaint
              </h2>
              <p className="mt-2">
                {`If you believe material on ${displayName} infringes your copyright—or if you need to report unauthorized copying of ${displayName} materials—email`}{" "}
                <a
                  href={`mailto:${author.email}`}
                  className="font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-2"
                >
                  {author.email}
                </a>{" "}
                or reach out via{" "}
                <Link
                  href="/contact"
                  className="font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-2"
                >
                  Contact
                </Link>
                .
              </p>
              <p className="mt-2">
                A valid copyright complaint should include:
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>
                  Identification of the copyrighted work claimed to be infringed
                </li>
                <li>
                  The exact URL(s) or repository path where the material appears
                </li>
                <li>Your full name, email address, and contact information</li>
                <li>
                  A statement of good-faith belief that the disputed use is not
                  authorized by the copyright owner, its agent, or the law
                </li>
                <li>
                  A statement that the information in the notice is accurate
                  and, under penalty of perjury, that you are the copyright
                  owner or authorized to act on the owner&apos;s behalf
                </li>
                <li>Your physical or electronic signature</li>
              </ul>
            </section>

            <section>
              <h2 className="font-medium tracking-tight text-stone-900">
                6. Review, hosting platforms &amp; legal frameworks
              </h2>
              <p className="mt-2">
                Upon receiving a complete notice, we review the claim, disable
                or remove confirmed infringing material where hosted by us, and
                notify the relevant party where applicable. For unauthorized
                copies hosted elsewhere, we may submit takedown requests
                directly to third-party hosting and code platforms (such as
                GitHub, Vercel, or Cloudflare) under their respective copyright
                policies.
              </p>
              <p className="mt-2">
                {`Where United States law applies, takedown notices follow the notice-and-takedown elements of the Digital Millennium Copyright Act, 17 U.S.C. § 512 (US DMCA Section 512). ${displayName} does not claim to hold a separate US Copyright Office designated DMCA agent registration unless explicitly filed and updated here. Where Indian law applies, original works and infringement remedies are governed by the`}{" "}
                <strong className="font-medium text-neutral-900">
                  Indian Copyright Act, 1957
                </strong>{" "}
                (including provisions on exclusive rights, infringement, and
                fair dealing).
              </p>
            </section>
          </div>

          <div className="mt-10">
            <AdSlot
              label="DMCA · Pre-Footer"
              variant="banner"
              slotId="2632203935"
            />
          </div>
        </article>
      </div>
    </div>
  );
}
