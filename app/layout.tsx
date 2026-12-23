import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { AnalyticsTracker } from "@/components/system/analytics";
import { NavigationLoader } from "@/app/_shared/navigation/navigation-loader";
import { PathMemoryTracker } from "@/app/_shared/navigation/path-memory-tracker";
import { ScrollMemory } from "@/app/_shared/scroll/scroll-memory";
import { JsonLd, getRootSiteJsonLd } from "@/lib/seo";
import { siteConfig } from "@/lib/site";
import { Suspense } from "react";

const caveat = localFont({
  src: "../public/fonts/caveat.woff2",
  weight: "400 700",
  variable: "--font-caveat",
  display: "swap",
});

const geistSans = localFont({
  src: "../public/fonts/geist-sans.woff2",
  weight: "100 900",
  variable: "--font-geist-sans",
  display: "swap",
});

const instrumentSerif = localFont({
  src: "../public/fonts/instrument-serif.woff2",
  weight: "400",
  variable: "--font-serif-display",
  display: "swap",
});

const geistMono = localFont({
  src: "../public/fonts/geist-mono.woff2",
  weight: "100 900",
  variable: "--font-geist-mono",
  display: "swap",
});

const googleSiteVerification = process.env.GOOGLE_SITE_VERIFICATION;

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.title,
    template: `%s | ${siteConfig.displayName}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.displayName,
  authors: [
    { name: siteConfig.author.name, url: siteConfig.author.portfolioUrl },
  ],
  creator: siteConfig.author.name,
  publisher: siteConfig.displayName,
  keywords: [...siteConfig.keywords],
  category: "technology",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteConfig.url,
    siteName: siteConfig.displayName,
    title: siteConfig.title,
    description: siteConfig.description,
    images: [
      {
        url: `${siteConfig.url}${siteConfig.ogImage}?v=${siteConfig.ogImageVersion}`,
        width: 1200,
        height: 630,
        alt: `${siteConfig.displayName} — free React UI components`,
        type: "image/webp",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.description,
    creator: siteConfig.author.twitter,
    site: siteConfig.author.twitter,
    images: [
      {
        url: `${siteConfig.url}${siteConfig.ogImage}?v=${siteConfig.ogImageVersion}`,
        width: 1200,
        height: 630,
        alt: `${siteConfig.displayName} — free React UI components`,
      },
    ],
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
  },
  ...(googleSiteVerification
    ? { verification: { google: googleSiteVerification } }
    : {}),
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${caveat.variable} ${geistMono.variable} ${instrumentSerif.variable} h-full antialiased selection:bg-neutral-800 selection:text-white`}
    >
      <head>
        <meta name="google-adsense-account" content="ca-pub-4335003979886463" />
        <meta
          name="dmca-site-verification"
          content="RkUyN0VZb25ELzNIbU9hVmRnYVIwZz090"
        />
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4335003979886463"
          crossOrigin="anonymous"
        />
      </head>
      <body
        suppressHydrationWarning
        className="flex min-h-full flex-col overflow-x-hidden"
      >
        <JsonLd data={getRootSiteJsonLd()} />
        {children}
        <AnalyticsTracker />
        <Suspense fallback={null}>
          <PathMemoryTracker />
          <ScrollMemory />
        </Suspense>
        <NavigationLoader />
      </body>
    </html>
  );
}
