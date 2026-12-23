import type { Metadata } from "next";
import { CtaButtons } from "./_components/cta-buttons";
import { SiteFooter } from "./_components/site-footer";
import { HomeTestimonials } from "./_components/home-testimonials";
import { ShowcaseScrollRestoration } from "@/app/_shared/scroll/showcase-scroll-restoration";
import { createPageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site";
import { MarketingSiteNav } from "./_components/marketing-site-nav";
import { HomeSeoFaq } from "./_components/home-seo-faq";
import { PixelFadeBackground } from "@/components/background/pixel-fade-background";
import { HeroHeadline } from "./_components/hero-headline";
import { HeroComponentPreviewDemo } from "./_components/hero-component-preview-demo";
import { SponsorSection } from "./_components/sponsor-section";
import { MacbookBrowserFrame } from "./_components/macbook-browser-frame";
import { CategoryBentoSection } from "./_components/category-bento-section";
import { TemplatesBentoSection } from "./_components/templates-bento-section";
import { HomeCtaBanner } from "./_components/home-cta-banner";

export const metadata: Metadata = createPageMetadata({
  title: siteConfig.title,
  description: siteConfig.description,
  path: "/",
  absoluteTitle: true,
});

export default function Home() {
  return (
    <div className="relative isolate flex min-h-screen w-full min-w-0 flex-col overflow-x-clip selection:bg-neutral-800 selection:text-white">
      <PixelFadeBackground position="absolute" />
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
        <CategoryBentoSection />
        <TemplatesBentoSection />

        <div className="w-full max-w-340 px-4 md:px-0">
          <HomeTestimonials />
        </div>
        <HomeCtaBanner />
        <HomeSeoFaq />
      </div>

      <SiteFooter />
    </div>
  );
}
