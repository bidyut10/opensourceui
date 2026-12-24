import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { AdSlot } from "@/app/_shared/ads/ad-slot";
import { CtaButtons } from "./_components/cta-buttons";
import { ShowcaseScrollRestoration } from "@/app/_shared/scroll/showcase-scroll-restoration";
import { createPageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site";
import { MarketingSiteNav } from "./_components/marketing-site-nav";
import { HeroHeadline } from "./_components/hero-headline";
import { SponsorSection } from "./_components/sponsor-section";
import { MacbookBrowserFrame } from "./_components/macbook-browser-frame";

const HeroComponentPreviewDemo = dynamic(() =>
  import("./_components/hero-component-preview-demo").then(
    (m) => m.HeroComponentPreviewDemo,
  ),
);
const CategoryBentoSection = dynamic(() =>
  import("./_components/category-bento-section").then(
    (m) => m.CategoryBentoSection,
  ),
);
const TemplatesBentoSection = dynamic(() =>
  import("./_components/templates-bento-section").then(
    (m) => m.TemplatesBentoSection,
  ),
);
const HomeTestimonials = dynamic(() =>
  import("./_components/home-testimonials").then((m) => m.HomeTestimonials),
);
const HomeCtaBanner = dynamic(() =>
  import("./_components/home-cta-banner").then((m) => m.HomeCtaBanner),
);
const HomeSeoFaq = dynamic(() =>
  import("./_components/home-seo-faq").then((m) => m.HomeSeoFaq),
);
const SiteFooter = dynamic(() =>
  import("./_components/site-footer").then((m) => m.SiteFooter),
);

export const metadata: Metadata = createPageMetadata({
  title: siteConfig.title,
  description: siteConfig.description,
  path: "/",
  absoluteTitle: true,
});

export default function Home() {
  return (
    <div className="relative isolate flex min-h-screen w-full min-w-0 flex-col overflow-x-clip selection:bg-neutral-800 selection:text-white">
      {/* <PixelFadeBackground position="absolute" /> */}
      <MarketingSiteNav />

      <div className="relative z-10 flex w-full min-w-0 flex-col items-center gap-6 px-3 md:px-4">
        <ShowcaseScrollRestoration />

        <div className="mt-32 mb-10 w-full max-w-xl px-4 md:mt-4 md:px-0">
          <HeroHeadline />
          <p className="mt-6 text-center text-base tracking-tight text-stone-600">
            100+ production-ready components, blocks, templates, landing pages,
            and micro-interactions crafted with React, Tailwind CSS, and Motion
            — ready to copy, paste, and ship in your own codebase.
          </p>
          <CtaButtons />
          <SponsorSection />
        </div>

        <div className="w-full max-w-7xl px-4 md:px-0">
          <MacbookBrowserFrame path="/components">
            <HeroComponentPreviewDemo />
          </MacbookBrowserFrame>
        </div>

        <div className="mx-auto mt-10 w-full max-w-7xl px-4 sm:px-6">
          <AdSlot
            label="Home · Post-Hero"
            variant="banner"
            slotId="5157974124"
          />
        </div>

        <CategoryBentoSection />
        <TemplatesBentoSection />

        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
          <AdSlot
            label="Home · Mid Banner"
            variant="banner"
            slotId="2632203935"
          />
        </div>

        <div className="w-full max-w-340 px-4 md:px-0">
          <HomeTestimonials />
        </div>
        <HomeCtaBanner />
        <HomeSeoFaq />

        <div className="mx-auto w-full max-w-7xl px-4 pb-6 sm:px-6">
          <AdSlot
            label="Home · Pre-Footer"
            variant="in-article"
            slotId="2632203935"
          />
        </div>
      </div>

      <SiteFooter />
    </div>
  );
}
