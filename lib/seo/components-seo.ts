import { siteConfig } from "@/lib/site";

const MOCKUP_KEYWORDS = [
  "device mockup components",
  "apple device mockups",
  "iphone mockup",
  "iphone 15 pro mockup",
  "apple iphone mockup",
  "macbook mockup",
  "ipad mockup",
  "apple watch mockup",
  "ipod mockup",
  "browser mockup",
  "react device mockups",
  "next.js device mockups",
  "ui device frames",
  "phone mockup component",
] as const;

const CATEGORY_EXTRA_KEYWORDS: Record<string, readonly string[]> = {
  Mockups: MOCKUP_KEYWORDS,
  Background: [
    "react animated backgrounds",
    "interactive canvas backgrounds",
    "webgl dither background",
    "hero section backgrounds",
    "tailwind background effects",
    "ambient canvas background react",
  ],
  "Background-pattern": [
    "css background patterns",
    "tailwind background patterns",
    "subtle grid background",
    "svg dot grid pattern",
  ],
  Buttons: [
    "free react buttons",
    "tailwind button components",
    "copy paste buttons",
    "slide to confirm button react",
    "slide to confirm button",
    "3d icon button react",
    "3d button ui",
    "react split button component",
    "react button group",
    "copy to clipboard button",
    "quantity stepper ui",
    "pill switch ui",
  ],
  Widgets: [
    "react widgets",
    "free ui widgets",
    "dashboard widgets",
    "ios style widgets react",
    "react ui widgets",
    "react clock component",
  ],
  Forms: ["react form components", "tailwind form blocks", "free form ui"],
  Inputs: [
    "react input components",
    "tailwind inputs",
    "react input group components",
    "react textbox component",
  ],
  Loaders: ["react loaders", "tailwind loading spinners"],
  Gallery: [
    "react gallery components",
    "image gallery ui",
    "gallery component",
  ],
  Socials: [
    "social media ui components",
    "react social cards",
    "twitter post ui",
  ],
  Tables: [
    "react table components",
    "tailwind data tables",
    "sortable react data table",
    "saas billing table react",
  ],
  Audio: [
    "react audio player",
    "music player ui components",
    "music player component react",
    "react audio player component",
    "audio recorder component",
  ],
  Map: [
    "react world map",
    "pixel world map",
    "interactive map component",
    "3d pixel globe react",
    "interactive world globe component",
  ],
  Accordions: [
    "react accordion component",
    "expanding image accordion",
    "tailwind accordion ui",
  ],
  Avatar: [
    "react avatar stack",
    "overlapping avatar group",
    "tailwind avatar component",
  ],
  Calender: [
    "react calendar component",
    "date range picker react",
    "react date range picker",
    "month picker ui",
    "event countdown widget",
  ],
  Docks: [
    "macos dock react",
    "floating app dock",
    "floating pill ui",
    "dock components",
    "react dock component",
    "macos ui library",
    "spotlight command bar react",
  ],
  Frames: [
    "polaroid photo frame react",
    "image frame components",
    "transform box ui",
  ],
  Otp: ["react otp input", "verification code input", "tailwind otp field"],
  Resources: ["resource links panel", "documentation link cards"],
  Text: [
    "annotated text react",
    "journal writing card",
    "animated text highlight",
  ],
  Notifications: [
    "react toast notifications",
    "notification ui components",
    "apple notification ui",
    "ios notification ui",
    "chat bubble template",
  ],
  Navbar: [
    "react navbar component",
    "liquid glass navbar",
    "floating bottom navbar react",
    "tailwind navbar",
  ],
};

export function getCategorySeoDescription(
  category: string,
  itemCount: number,
): string {
  const noun = itemCount === 1 ? "component" : "components";

  if (category === "Mockups") {
    return `Browse ${itemCount} Apple device mockup ${noun} for React and Next.js — iPhone, MacBook, iPad, Watch, iPod, and browser frames. Free for personal and non-commercial use with attribution on ${siteConfig.displayName}.`;
  }

  return `Browse ${itemCount} ${category.toLowerCase()} ${noun} for React and Next.js on ${siteConfig.displayName}. Copy-paste TypeScript source with Tailwind CSS v4, free for personal and non-commercial use with attribution.`;
}

export function getCategorySeoTitle(category: string): string {
  if (category === "Mockups") {
    return "Free iPhone, MacBook & Device Mockups for React";
  }

  return `${category} React Components — Copy & Paste UI`;
}

export function getCategorySeoKeywords(category: string): string[] {
  const extras = CATEGORY_EXTRA_KEYWORDS[category] ?? [
    `${category.toLowerCase()} react components`,
    `free ${category.toLowerCase()} components`,
    `tailwind ${category.toLowerCase()}`,
  ];

  return [
    ...extras,
    "free react components",
    "free next.js library",
    "tailwind blocks",
    "copy paste ui",
    siteConfig.displayName,
  ];
}

export function getBrowseAllSeoDescription(totalCount: number): string {
  return `Browse ${totalCount}+ free UI components in Opensource UI — copy-paste React, Next.js, Tailwind CSS v4 & Motion buttons, inputs, forms, SaaS tables, 3D globes, world maps, WebGL backgrounds, notifications, widgets, and Apple device mockups.`;
}

export function getBrowseAllSeoTitle(): string {
  return "Free UI Components — React, Next.js, Tailwind & Motion Library";
}

export function getBrowseAllSeoKeywords(): string[] {
  return [...siteConfig.keywords];
}

export function getMockupComponentKeywords(title: string): string[] {
  const lower = title.toLowerCase();
  const specific: string[] = [];

  if (lower.includes("iphone")) {
    specific.push(
      "iphone mockup",
      "iphone 15 mockup",
      "iphone 15 pro mockup",
      "apple iphone mockup",
      "iphone frame mockup",
      "react iphone mockup",
    );
  }
  if (lower.includes("macbook") || lower.includes("mac book")) {
    specific.push(
      "macbook mockup",
      "apple macbook mockup",
      "laptop mockup react",
    );
  }
  if (lower.includes("ipad")) {
    specific.push("ipad mockup", "apple ipad mockup");
  }
  if (lower.includes("watch")) {
    specific.push("apple watch mockup", "watch mockup react");
  }
  if (lower.includes("ipod")) {
    specific.push(
      "ipod mockup",
      "apple ipod mockup",
      "ipod ui",
      "ipod classic ui",
    );
  }
  if (lower.includes("browser")) {
    specific.push(
      "browser mockup",
      "safari browser mockup",
      "desktop browser frame",
    );
  }

  return [...specific, ...MOCKUP_KEYWORDS];
}

export function getComponentExtraKeywords(
  title: string,
  category: string,
): string[] {
  if (category === "Mockups") {
    return getMockupComponentKeywords(title);
  }

  const categoryKeywords = CATEGORY_EXTRA_KEYWORDS[category] ?? [];
  const lowerTitle = title.toLowerCase();
  const specific: string[] = [];

  if (lowerTitle.includes("dither")) {
    specific.push(
      "webgl dither background",
      "bayer dither react",
      "dither image effect",
    );
  }
  if (lowerTitle.includes("globe")) {
    specific.push(
      "3d pixel globe",
      "interactive 3d globe react",
      "fibonacci sphere globe",
    );
  }
  if (lowerTitle.includes("world map")) {
    specific.push(
      "pixel world map",
      "robinson projection map react",
      "interactive world map",
    );
  }

  return [...specific, ...categoryKeywords];
}

const CATEGORY_CATALOG_INTROS: Record<string, string> = {
  Mockups:
    "Interactive Apple device frames for React and Next.js — iPhone, MacBook, iPad, Apple Watch, iPod, and Safari browser mockups ready to drop into landing pages and product demos.",
  Buttons:
    "Tactile, Motion-animated React buttons including slide-to-confirm, 3D icon buttons, glossy CTAs, quantity steppers, dimple switches, and copy-to-clipboard triggers.",
  Background:
    "GPU-accelerated WebGL dithered image/video backgrounds and interactive HTML5 canvas scenes — koi pond, garden butterflies, snowfall, blossom breeze, paper planes, and ASCII fields.",
  Map: "Interactive pixel-grid world maps and 3D Fibonacci-sphere globes with Robinson projection, drag-to-spin inertia, and morphing country flag pins.",
  Tables:
    "Production-ready SaaS React data tables with sorting, live search, status filter pills, expandable order drawers, inline RBAC role dropdowns, and animated progress bars.",
  Widgets:
    "Compact dashboard and iOS-inspired React widgets — analog clocks, battery rings, daily activity calendars, audio recorders, map cards, and lockscreen-style status tiles.",
  Notifications:
    "Animated toast and banner notifications inspired by Apple, iOS, chat bubbles, deploy alerts, incoming calls, calendar reminders, and payment confirmations.",
  Docks:
    "Floating macOS-style app docks, pill navigation bars, and Spotlight command search bars built with Motion spring physics.",
  Forms:
    "Clean, accessible React login, signup, forgot-password, contact, and newsletter forms styled with Tailwind CSS v4.",
  Inputs:
    "Accessible React form controls — floating labels, comboboxes, password strength fields, phone inputs, file uploads, date fields, and input groups.",
  Audio:
    "Interactive React music players, live audio room cards, and compact media controls with smooth Motion transitions.",
  Calender:
    "Interactive React date range pickers and event countdown cards with clean keyboard and pointer support.",
  Accordions:
    "Spring-animated expanding image accordions with keyboard navigation and smooth flex transitions.",
};

export function getCategoryCatalogIntro(category: string): string {
  return (
    CATEGORY_CATALOG_INTROS[category] ??
    `Copy-paste ${category.toLowerCase()} components built with React, TypeScript, Tailwind CSS v4, and Motion — each with a live interactive demo and full source code.`
  );
}
