import type { Metadata } from "next";
import Link from "next/link";

import { MarketingSiteNav } from "@/app/(marketing)/_components/marketing-site-nav";
import { AdSlot } from "@/app/_shared/ads/ad-slot";
import { createPageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = createPageMetadata({
  title: `License | ${siteConfig.displayName}`,
  description: `OpenSourceUI Personal & Non-Commercial License — permissions, mandatory attribution, commercial restrictions, and copyright ownership for ${siteConfig.displayName}.`,
  path: "/license",
});

export default function LicensePage() {
  const { author, displayName, github, url } = siteConfig;

  return (
    <div className="flex min-h-screen w-full min-w-0 flex-col overflow-x-hidden selection:bg-neutral-800 selection:text-white">
      <div className="flex w-full min-w-0 flex-1 flex-col items-center px-5 pt-4 pb-20 md:px-4">
        <article className="w-full max-w-xl">
          <MarketingSiteNav />

          <div className="mt-20">
            <h1 className="font-sans text-xl leading-[1.2] font-normal tracking-tighter text-stone-900 md:text-2xl">
              Personal &amp; Non-Commercial License
            </h1>
            <p className="mt-2 text-sm text-neutral-500">
              Source-available license · Last updated{" "}
              {siteConfig.lastUpdatedLabel}
            </p>
          </div>

          <div className="mt-8 space-y-6 text-sm leading-relaxed text-neutral-700">
            <section>
              <h2 className="font-medium tracking-tight text-stone-900">
                1. Overview
              </h2>
              <p className="mt-2">
                {displayName} ({url}) is distributed under the custom{" "}
                <strong className="font-medium text-neutral-900">
                  OpenSourceUI Personal &amp; Non-Commercial License
                </strong>
                . This is a source-available license, not an Open Source
                Initiative (OSI)-approved open-source license. Individual
                components are free to copy and modify for permitted personal
                and non-commercial projects when you follow the attribution and
                restriction terms below.
              </p>
            </section>

            <section>
              <h2 className="font-medium tracking-tight text-stone-900">
                2. Permitted personal &amp; non-commercial use
              </h2>
              <p className="mt-2">
                {`Subject to mandatory attribution, you may use, copy, and modify individual ${displayName} components at no cost for:`}
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>Personal projects</li>
                <li>Learning and experimentation</li>
                <li>Personal portfolio projects</li>
                <li>Non-commercial hobby projects</li>
              </ul>
            </section>

            <section>
              <h2 className="font-medium tracking-tight text-stone-900">
                3. Mandatory attribution
              </h2>
              <p className="mt-2">
                {`Every permitted project that uses any ${displayName} component or material must provide visible attribution:`}
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>
                  Credit{" "}
                  <strong className="font-medium text-neutral-900">
                    OpenSourceUI
                  </strong>
                </li>
                <li>
                  Include the URL{" "}
                  <a
                    href={url}
                    className="font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-2"
                  >
                    https://opensourceui.in
                  </a>
                </li>
                <li>
                  Display the attribution visibly in your project&apos;s{" "}
                  <code className="rounded bg-neutral-100 px-1 py-0.5 font-mono text-xs">
                    README
                  </code>
                  , credits, or acknowledgement section
                </li>
              </ul>
            </section>

            <section>
              <h2 className="font-medium tracking-tight text-stone-900">
                4. Prohibited commercial use &amp; redistribution
              </h2>
              <p className="mt-2">
                Without separate prior written permission from {author.name},
                you may not use, copy, modify, or distribute {displayName}{" "}
                materials for:
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>Paid products and applications</li>
                <li>SaaS products or subscription services</li>
                <li>Company projects and internal business tools</li>
                <li>Employer-related development</li>
                <li>Client and freelance projects</li>
                <li>Commercial or monetized websites and applications</li>
                <li>Paid templates, UI kits, and component collections</li>
                <li>
                  Redistributing the complete repository or component collection
                </li>
                <li>
                  Creating competing UI libraries or marketplaces using{" "}
                  {`${displayName} materials`}
                </li>
                <li>
                  Rebranding or claiming ownership of original {displayName}{" "}
                  materials
                </li>
              </ul>
            </section>

            <section>
              <h2 className="font-medium tracking-tight text-stone-900">
                5. Commercial licensing inquiries
              </h2>
              <p className="mt-2">
                {`Need to use ${displayName} components in a client project, company app, SaaS product, or commercial website? Request written commercial permission via`}{" "}
                <Link
                  href="/contact"
                  className="font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-2"
                >
                  Contact
                </Link>{" "}
                or email{" "}
                <a
                  href={`mailto:${author.email}`}
                  className="font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-2"
                >
                  {author.email}
                </a>
                .
              </p>
            </section>

            <section>
              <h2 className="font-medium tracking-tight text-stone-900">
                6. Copyright ownership &amp; prior releases
              </h2>
              <p className="mt-2">
                Original component code, site design, documentation, graphics,
                and branding are owned by {author.name} ({displayName}). Breach
                of these license conditions automatically terminates your
                license, and unauthorized use beyond this license constitutes
                copyright infringement.
              </p>
              <p className="mt-2">
                Third-party libraries and brand marks remain owned by their
                respective owners. Earlier repository commits distributed under
                the MIT License remain governed by MIT solely for copies already
                obtained under those prior releases. The full text is available
                in{" "}
                <a
                  href={`${github.url}/blob/main/LICENSE`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-2"
                >
                  LICENSE
                </a>
                .
              </p>
            </section>

            <section>
              <h2 className="font-medium tracking-tight text-stone-900">
                7. Related policies
              </h2>
              <p className="mt-2">
                See{" "}
                <Link
                  href="/terms"
                  className="font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-2"
                >
                  Terms of Use
                </Link>
                ,{" "}
                <Link
                  href="/dmca"
                  className="font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-2"
                >
                  Copyright &amp; DMCA
                </Link>
                , and{" "}
                <Link
                  href="/privacy"
                  className="font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-2"
                >
                  Privacy Policy
                </Link>
                .
              </p>
            </section>
          </div>

          <div className="mt-10">
            <AdSlot
              label="License · Pre-Footer"
              variant="banner"
              slotId="2632203935"
            />
          </div>
        </article>
      </div>
    </div>
  );
}
