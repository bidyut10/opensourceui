"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { motion, useReducedMotion } from "motion/react";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export type PixelMapTheme = "light" | "dark";
export type PixelMapShape = "square" | "dot";
export type PixelMapDensity = "default" | "fine" | "ultra";

export interface PixelMapLocation {
  /** Optional stable identifier (falls back to label + index) */
  id?: string;
  /** Primary title shown when expanded (also auto-resolved if `place` and `lat`/`lng` are omitted) */
  label: string;
  /** Optional state, city, or country name (e.g. "California", "West Bengal", "Tokyo") */
  place?: string;
  /** Optional ISO 2-letter country code for the flag (auto-inferred for built-in places) */
  countryCode?: string;
  /** Exact latitude (-90..90); overrides `place` lookup when provided with `lng` */
  lat?: number;
  /** Exact longitude (-180..180); overrides `place` lookup when provided with `lat` */
  lng?: number;
  /** Secondary subtitle shown beneath the title (e.g. "Kolkata, India") */
  region?: string;
  /** Optional concise note shown inside the expanded pin */
  description?: string;
  /** Optional external/internal URL */
  href?: string;
}

export interface PixelWorldMapProps {
  /** Locations, states, or cities to pin on the map */
  locations?: readonly PixelMapLocation[];
  /** Adapts micro-pixel tones for light or dark (#09090B) surfaces */
  theme?: PixelMapTheme;
  /** Micro-pixel geometry ("square" = crisp pixel, "dot" = micro-stipple) */
  pixelShape?: PixelMapShape;
  /** Desktop grid resolution: "default" (300×144), "fine" (344×166), or "ultra" (388×186) */
  density?: PixelMapDensity;
  /** Optional location `id` expanded initially */
  defaultActiveId?: string;
  /** Enables subtle cursor illumination across the pixel grid */
  interactive?: boolean;
  /** Fired when a location is clicked or selected via keyboard */
  onLocationSelect?: (location: PixelMapLocation) => void;
  /** Wrapper sizing and spacing classes */
  className?: string;
}

type SizeTier = "mobile" | "tablet" | "desktop";

interface PinMetrics {
  tier: SizeTier;
  collapsedSize: number;
  flagSize: number;
  beakWidth: number;
  beakHeight: number;
  beakTipHeight: number;
  padX: number;
  padY: number;
  padRight: number;
  expandedRadius: number;
  stagePadX: number;
  stagePadY: number;
}

interface ResolvedLocation {
  id: string;
  raw: PixelMapLocation;
  countryCode: string | null;
  lat: number;
  lng: number;
  col: number;
  row: number;
  u: number;
  v: number;
}

interface LandCell {
  col: number;
  row: number;
  /** 0..5 neutral shade tier (coastlines sit lighter; interior varies organically) */
  shade: 0 | 1 | 2 | 3 | 4 | 5;
  waveDelay: number;
}

interface RasterizedGrid {
  cells: LandCell[];
  rowStart: Int32Array;
  rowEnd: Int32Array;
}

type LonLat = readonly [number, number];

const DENSITY_GRID: Record<PixelMapDensity, readonly [number, number]> = {
  default: [300, 144],
  fine: [344, 166],
  ultra: [388, 186],
};

// Container-adaptive pin & teardrop geometry (mathematically matched so beak fuses cleanly into the circle rim)
const PIN_METRICS: Record<SizeTier, PinMetrics> = {
  mobile: {
    tier: "mobile",
    collapsedSize: 22,
    flagSize: 16,
    beakWidth: 11.6,
    beakHeight: 7.2,
    beakTipHeight: 5.5,
    padX: 7,
    padY: 7,
    padRight: 10,
    expandedRadius: 11,
    stagePadX: 6,
    stagePadY: 6,
  },
  tablet: {
    tier: "tablet",
    collapsedSize: 26,
    flagSize: 18,
    beakWidth: 14,
    beakHeight: 8.6,
    beakTipHeight: 6.5,
    padX: 8,
    padY: 8,
    padRight: 11,
    expandedRadius: 12,
    stagePadX: 8,
    stagePadY: 8,
  },
  desktop: {
    tier: "desktop",
    collapsedSize: 32,
    flagSize: 22,
    beakWidth: 17.2,
    beakHeight: 10.6,
    beakTipHeight: 8,
    padX: 9,
    padY: 9,
    padRight: 13,
    expandedRadius: 14,
    stagePadX: 10,
    stagePadY: 10,
  },
};

function getSizeTier(width: number): SizeTier {
  if (width < 480) return "mobile";
  if (width < 768) return "tablet";
  return "desktop";
}

function getResponsiveGridDims(
  tier: SizeTier,
  density: PixelMapDensity,
): readonly [number, number] {
  if (tier === "mobile") return [164, 79];
  if (tier === "tablet") return [228, 110];
  return DENSITY_GRID[density];
}

// Overdamped spring: silky deceleration, zero wobble, instant interruption recovery
const SHELL_SPRING = {
  type: "spring" as const,
  stiffness: 420,
  damping: 36,
  mass: 0.65,
};

// Six curated neutral alpha steps for crisp, organic pixel-grid depth
const SHADE_ALPHAS_LIGHT = [0.1, 0.145, 0.195, 0.245, 0.305, 0.37] as const;
const SHADE_ALPHAS_DARK = [0.09, 0.135, 0.185, 0.24, 0.3, 0.365] as const;

// Smooth, exact-inverse Robinson-curve projection with clean polar breathing room
const CENTER_LON = 11;
const LON_SPAN = 356;
const LAT_MAX = 85;
const LAT_MIN = -59;
const LAT_SPAN = LAT_MAX - LAT_MIN;

const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v));

function robinsonScaleX(lat: number): number {
  const t = clamp(lat / 90, -1, 1);
  const t2 = t * t;
  return 1 - 0.5072 * t2 - 0.06 * t2 * t2;
}

function projectToUv(lon: number, lat: number): readonly [number, number] {
  const clampedLat = clamp(lat, LAT_MIN, LAT_MAX);
  const sx = robinsonScaleX(clampedLat);
  const u = 0.5 + ((lon - CENTER_LON) / LON_SPAN) * sx;
  const v = (LAT_MAX - clampedLat) / LAT_SPAN;
  return [clamp(u, 0.005, 0.995), clamp(v, 0.005, 0.995)];
}

function unprojectFromUv(u: number, v: number): readonly [number, number] {
  const lat = LAT_MAX - v * LAT_SPAN;
  const sx = robinsonScaleX(lat);
  const lon = CENTER_LON + ((u - 0.5) / Math.max(0.12, sx)) * LON_SPAN;
  return [lon, lat];
}

// Deterministic 2D hash + smooth value noise for multi-shade neutral pixel texture
function hash2d(x: number, y: number): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function smoothNoise2d(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const a = hash2d(ix, iy);
  const b = hash2d(ix + 1, iy);
  const c = hash2d(ix, iy + 1);
  const d = hash2d(ix + 1, iy + 1);

  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

/**
 * Built-in coordinate & country-code directory for global cities, US states, Indian states, and countries.
 * Entry format: [lat, lng, ISO_2_COUNTRY_CODE]
 */
const PLACE_COORDINATES: Record<string, readonly [number, number, string]> = {
  // US States & Cities
  "united states": [39.8, -98.6, "US"],
  usa: [39.8, -98.6, "US"],
  us: [39.8, -98.6, "US"],
  california: [36.8, -119.4, "US"],
  "san francisco": [37.77, -122.42, "US"],
  "los angeles": [34.05, -118.24, "US"],
  "new york": [40.71, -74.01, "US"],
  texas: [31.5, -99.3, "US"],
  austin: [30.27, -97.74, "US"],
  florida: [27.8, -81.7, "US"],
  miami: [25.76, -80.19, "US"],
  washington: [47.4, -120.7, "US"],
  seattle: [47.61, -122.33, "US"],
  oregon: [43.8, -120.5, "US"],
  illinois: [40.0, -89.2, "US"],
  chicago: [41.88, -87.63, "US"],
  massachusetts: [42.3, -71.8, "US"],
  boston: [42.36, -71.06, "US"],
  virginia: [37.5, -78.8, "US"],
  georgia: [32.7, -83.4, "US"],
  atlanta: [33.75, -84.39, "US"],
  colorado: [39.0, -105.5, "US"],
  denver: [39.74, -104.99, "US"],
  arizona: [34.2, -111.6, "US"],
  nevada: [39.3, -116.6, "US"],
  "north carolina": [35.5, -79.4, "US"],
  ohio: [40.3, -82.8, "US"],
  pennsylvania: [41.0, -77.6, "US"],
  michigan: [44.3, -85.4, "US"],
  alaska: [64.2, -152.5, "US"],

  // Americas
  canada: [56.1, -106.3, "CA"],
  toronto: [43.65, -79.38, "CA"],
  vancouver: [49.28, -123.12, "CA"],
  montreal: [45.5, -73.57, "CA"],
  mexico: [23.6, -102.5, "MX"],
  "mexico city": [19.43, -99.13, "MX"],
  brazil: [-14.2, -51.9, "BR"],
  "sao paulo": [-23.55, -46.63, "BR"],
  "são paulo": [-23.55, -46.63, "BR"],
  "rio de janeiro": [-22.91, -43.17, "BR"],
  argentina: [-34.6, -64.0, "AR"],
  "buenos aires": [-34.6, -58.38, "AR"],
  colombia: [4.6, -74.1, "CO"],
  chile: [-33.4, -70.6, "CL"],

  // Europe
  "united kingdom": [54.0, -2.0, "GB"],
  uk: [54.0, -2.0, "GB"],
  london: [51.51, -0.13, "GB"],
  ireland: [53.3, -7.8, "IE"],
  dublin: [53.35, -6.26, "IE"],
  france: [46.6, 2.2, "FR"],
  paris: [48.86, 2.35, "FR"],
  germany: [51.2, 10.4, "DE"],
  berlin: [52.52, 13.4, "DE"],
  frankfurt: [50.11, 8.68, "DE"],
  munich: [48.14, 11.58, "DE"],
  netherlands: [52.2, 5.3, "NL"],
  amsterdam: [52.37, 4.9, "NL"],
  switzerland: [46.8, 8.2, "CH"],
  zurich: [47.37, 8.54, "CH"],
  spain: [40.4, -3.7, "ES"],
  madrid: [40.42, -3.7, "ES"],
  barcelona: [41.39, 2.17, "ES"],
  italy: [42.5, 12.6, "IT"],
  milan: [45.46, 9.19, "IT"],
  rome: [41.9, 12.5, "IT"],
  sweden: [60.1, 18.6, "SE"],
  stockholm: [59.33, 18.07, "SE"],
  norway: [60.5, 8.5, "NO"],
  poland: [52.2, 19.1, "PL"],
  portugal: [39.4, -8.2, "PT"],
  lisbon: [38.72, -9.14, "PT"],
  iceland: [64.9, -18.5, "IS"],
  turkey: [39.0, 35.2, "TR"],
  istanbul: [41.01, 28.98, "TR"],

  // India (States & Major Cities)
  india: [21.1, 79.0, "IN"],
  "west bengal": [22.9, 87.8, "IN"],
  kolkata: [22.57, 88.36, "IN"],
  maharashtra: [19.6, 75.7, "IN"],
  mumbai: [19.08, 72.88, "IN"],
  pune: [18.52, 73.86, "IN"],
  karnataka: [14.8, 75.7, "IN"],
  bengaluru: [12.97, 77.59, "IN"],
  bangalore: [12.97, 77.59, "IN"],
  delhi: [28.61, 77.21, "IN"],
  "new delhi": [28.61, 77.21, "IN"],
  "tamil nadu": [11.1, 78.6, "IN"],
  chennai: [13.08, 80.27, "IN"],
  telangana: [17.8, 79.1, "IN"],
  hyderabad: [17.39, 78.49, "IN"],
  gujarat: [22.3, 71.2, "IN"],
  ahmedabad: [23.02, 72.57, "IN"],
  rajasthan: [27.0, 74.2, "IN"],
  kerala: [10.5, 76.3, "IN"],
  "uttar pradesh": [26.8, 80.9, "IN"],
  punjab: [31.1, 75.3, "IN"],
  assam: [26.2, 92.9, "IN"],

  // Middle East & Africa
  uae: [24.4, 54.4, "AE"],
  dubai: [25.2, 55.27, "AE"],
  "saudi arabia": [24.0, 45.0, "SA"],
  riyadh: [24.71, 46.68, "SA"],
  egypt: [26.8, 30.8, "EG"],
  cairo: [30.04, 31.24, "EG"],
  nigeria: [9.1, 8.7, "NG"],
  lagos: [6.52, 3.38, "NG"],
  kenya: [-1.3, 36.8, "KE"],
  nairobi: [-1.29, 36.82, "KE"],
  "south africa": [-30.6, 22.9, "ZA"],
  "cape town": [-33.92, 18.42, "ZA"],
  johannesburg: [-26.2, 28.05, "ZA"],

  // Asia-Pacific
  singapore: [1.35, 103.82, "SG"],
  japan: [36.2, 138.3, "JP"],
  tokyo: [35.68, 139.65, "JP"],
  osaka: [34.69, 135.5, "JP"],
  "south korea": [36.5, 127.9, "KR"],
  seoul: [37.57, 126.98, "KR"],
  china: [35.8, 104.2, "CN"],
  shanghai: [31.23, 121.47, "CN"],
  beijing: [39.9, 116.4, "CN"],
  "hong kong": [22.32, 114.17, "HK"],
  taiwan: [23.7, 121.0, "TW"],
  taipei: [25.03, 121.57, "TW"],
  indonesia: [-2.5, 118.0, "ID"],
  jakarta: [-6.21, 106.85, "ID"],
  thailand: [15.8, 100.9, "TH"],
  bangkok: [13.76, 100.5, "TH"],
  vietnam: [15.9, 107.8, "VN"],
  philippines: [12.8, 121.8, "PH"],
  australia: [-25.3, 133.8, "AU"],
  sydney: [-33.87, 151.21, "AU"],
  melbourne: [-37.81, 144.96, "AU"],
  "new zealand": [-41.3, 174.8, "NZ"],
  auckland: [-36.85, 174.76, "NZ"],
};

/**
 * High-precision cartographic landmass polygons in real [lon, lat] degrees.
 */
const WORLD_LAND_POLYGONS: readonly (readonly LonLat[])[] = [
  // North America & Central America
  [
    [-166.0, 60.0],
    [-162.0, 63.0],
    [-166.0, 65.5],
    [-163.0, 67.0],
    [-166.0, 68.5],
    [-156.5, 71.3],
    [-141.0, 69.8],
    [-133.0, 69.5],
    [-124.0, 70.0],
    [-115.0, 68.5],
    [-106.0, 68.2],
    [-95.0, 69.0],
    [-86.0, 69.0],
    [-82.0, 66.5],
    [-87.0, 64.0],
    [-91.0, 62.5],
    [-94.5, 60.0],
    [-94.0, 57.5],
    [-89.0, 55.5],
    [-82.0, 54.5],
    [-80.0, 51.5],
    [-78.5, 54.5],
    [-77.0, 58.0],
    [-78.5, 62.5],
    [-74.0, 62.0],
    [-70.0, 59.0],
    [-65.0, 60.5],
    [-61.0, 56.0],
    [-55.5, 52.0],
    [-61.0, 50.0],
    [-67.0, 49.0],
    [-64.0, 46.5],
    [-60.0, 46.0],
    [-66.0, 43.5],
    [-67.0, 44.8],
    [-70.5, 42.0],
    [-74.0, 40.5],
    [-75.5, 37.5],
    [-75.5, 35.2],
    [-81.0, 31.5],
    [-80.0, 25.5],
    [-81.5, 25.2],
    [-82.8, 28.0],
    [-84.5, 30.0],
    [-89.5, 29.2],
    [-94.0, 29.5],
    [-97.2, 26.0],
    [-97.5, 22.0],
    [-95.5, 18.8],
    [-91.5, 18.5],
    [-90.5, 21.2],
    [-87.0, 21.5],
    [-88.3, 16.0],
    [-83.5, 15.8],
    [-83.5, 11.0],
    [-82.5, 9.5],
    [-79.5, 9.2],
    [-77.5, 8.6],
    [-78.5, 7.6],
    [-81.0, 7.5],
    [-84.0, 9.2],
    [-87.5, 13.0],
    [-92.5, 14.8],
    [-97.0, 15.8],
    [-103.0, 18.5],
    [-105.5, 20.5],
    [-108.0, 24.5],
    [-112.5, 29.0],
    [-114.5, 31.6],
    [-114.2, 28.0],
    [-111.0, 24.5],
    [-109.9, 22.9],
    [-111.5, 24.0],
    [-114.5, 27.5],
    [-117.1, 32.5],
    [-120.5, 34.5],
    [-122.5, 37.8],
    [-124.4, 40.4],
    [-124.5, 43.0],
    [-124.1, 46.2],
    [-124.7, 48.4],
    [-123.5, 49.5],
    [-128.0, 52.0],
    [-131.0, 55.5],
    [-137.0, 58.5],
    [-141.0, 60.0],
    [-147.0, 61.0],
    [-151.0, 59.5],
    [-155.0, 57.5],
    [-162.0, 55.0],
    [-164.0, 57.5],
    [-161.0, 58.8],
  ],
  // Newfoundland
  [
    [-59.3, 47.6],
    [-55.8, 51.6],
    [-52.7, 47.6],
    [-55.4, 46.9],
  ],
  // Baffin Island
  [
    [-85.0, 73.0],
    [-74.0, 72.5],
    [-66.0, 69.0],
    [-62.0, 66.0],
    [-65.0, 62.5],
    [-72.0, 63.0],
    [-78.0, 65.5],
    [-75.0, 68.5],
    [-82.0, 70.5],
  ],
  // Victoria Island
  [
    [-118.0, 72.5],
    [-104.0, 73.5],
    [-101.0, 69.5],
    [-115.0, 69.0],
  ],
  // Ellesmere Island
  [
    [-88.0, 81.0],
    [-68.0, 82.8],
    [-64.0, 79.5],
    [-76.0, 76.5],
    [-86.0, 78.0],
  ],
  // Banks Island
  [
    [-125.0, 73.5],
    [-116.0, 74.2],
    [-118.0, 71.5],
    [-124.0, 71.8],
  ],
  // Cuba & Hispaniola
  [
    [-84.9, 21.9],
    [-81.0, 23.1],
    [-74.1, 20.2],
    [-77.5, 19.9],
    [-82.5, 22.2],
  ],
  [
    [-74.3, 18.4],
    [-71.8, 19.9],
    [-68.4, 18.6],
    [-71.4, 17.8],
  ],
  // Greenland
  [
    [-44.0, 59.8],
    [-50.0, 62.0],
    [-53.0, 66.0],
    [-55.0, 71.0],
    [-59.0, 75.5],
    [-68.0, 76.5],
    [-72.0, 78.5],
    [-62.0, 81.5],
    [-44.0, 83.0],
    [-26.0, 82.5],
    [-18.0, 80.5],
    [-19.0, 76.0],
    [-21.0, 71.0],
    [-25.0, 68.0],
    [-35.0, 65.5],
    [-41.0, 63.0],
    [-43.0, 60.5],
  ],
  // Iceland
  [
    [-24.4, 64.0],
    [-23.8, 66.2],
    [-15.2, 66.4],
    [-13.6, 65.0],
    [-19.0, 63.4],
  ],
  // Svalbard
  [
    [11.0, 77.5],
    [13.0, 79.8],
    [21.5, 79.5],
    [20.5, 77.2],
  ],
  // South America
  [
    [-77.5, 8.6],
    [-75.5, 10.5],
    [-71.5, 12.0],
    [-69.0, 11.2],
    [-63.0, 10.7],
    [-59.0, 8.0],
    [-54.0, 5.5],
    [-50.0, 1.5],
    [-48.5, -0.5],
    [-41.0, -2.8],
    [-35.2, -5.5],
    [-34.8, -8.5],
    [-38.5, -13.0],
    [-39.0, -18.0],
    [-41.0, -22.8],
    [-48.0, -25.5],
    [-50.0, -30.0],
    [-53.5, -34.5],
    [-58.0, -35.0],
    [-57.5, -38.5],
    [-63.0, -40.5],
    [-65.0, -43.0],
    [-67.0, -46.0],
    [-66.0, -48.0],
    [-69.0, -52.5],
    [-66.5, -54.8],
    [-69.0, -55.8],
    [-73.0, -53.5],
    [-75.5, -49.0],
    [-74.0, -44.0],
    [-73.5, -37.0],
    [-71.5, -30.0],
    [-70.5, -23.0],
    [-71.5, -17.5],
    [-77.0, -12.0],
    [-81.3, -4.8],
    [-80.0, -2.0],
    [-80.8, 0.5],
    [-78.0, 3.5],
    [-77.5, 7.0],
  ],
  // Great Britain
  [
    [-5.6, 50.1],
    [-5.2, 51.6],
    [-4.8, 53.3],
    [-5.2, 55.0],
    [-6.1, 56.8],
    [-5.4, 58.6],
    [-3.0, 58.6],
    [-1.8, 57.6],
    [-2.0, 55.8],
    [-0.2, 54.0],
    [1.7, 52.6],
    [1.4, 51.1],
    [-1.2, 50.7],
    [-3.5, 50.4],
  ],
  // Ireland
  [
    [-10.2, 51.7],
    [-9.9, 53.5],
    [-8.4, 55.2],
    [-6.0, 55.2],
    [-5.6, 54.0],
    [-6.2, 52.2],
    [-8.2, 51.6],
  ],
  // Mainland Eurasia
  [
    [-5.6, 36.0],
    [-9.2, 37.0],
    [-9.4, 39.5],
    [-8.9, 42.0],
    [-9.2, 43.3],
    [-2.0, 43.4],
    [-1.5, 45.8],
    [-4.7, 48.3],
    [-1.8, 49.6],
    [1.8, 51.0],
    [4.8, 53.0],
    [8.5, 53.8],
    [8.2, 57.0],
    [10.6, 57.7],
    [10.8, 54.4],
    [14.0, 54.0],
    [19.0, 54.6],
    [21.2, 56.5],
    [24.0, 57.5],
    [24.5, 59.5],
    [29.5, 60.0],
    [21.5, 60.5],
    [21.2, 63.5],
    [24.8, 65.8],
    [21.5, 64.5],
    [18.0, 62.5],
    [18.5, 59.5],
    [16.0, 56.2],
    [13.0, 55.4],
    [12.0, 57.7],
    [10.7, 59.8],
    [7.0, 58.0],
    [5.0, 60.5],
    [6.0, 62.5],
    [10.5, 64.5],
    [14.5, 67.5],
    [18.5, 69.5],
    [25.5, 71.1],
    [31.0, 70.0],
    [33.0, 69.2],
    [41.0, 67.0],
    [38.0, 65.0],
    [40.5, 64.5],
    [44.0, 66.5],
    [44.5, 68.5],
    [54.0, 68.5],
    [61.0, 69.5],
    [68.0, 71.5],
    [73.0, 72.5],
    [82.0, 73.5],
    [93.0, 75.5],
    [104.0, 77.6],
    [114.0, 74.0],
    [126.0, 73.5],
    [138.0, 72.0],
    [150.0, 71.0],
    [164.0, 69.8],
    [178.0, 66.5],
    [179.0, 65.0],
    [172.0, 64.5],
    [176.0, 62.5],
    [166.0, 60.0],
    [162.5, 56.5],
    [159.0, 53.0],
    [156.5, 51.0],
    [155.5, 54.0],
    [158.0, 58.5],
    [162.0, 61.5],
    [154.0, 59.5],
    [143.0, 59.2],
    [137.0, 55.0],
    [141.0, 53.0],
    [140.5, 48.0],
    [135.5, 44.0],
    [131.5, 42.6],
    [129.0, 41.0],
    [127.5, 39.2],
    [129.4, 36.0],
    [128.5, 34.9],
    [126.2, 34.7],
    [126.4, 37.5],
    [124.5, 39.8],
    [121.5, 39.0],
    [121.0, 40.8],
    [118.0, 39.0],
    [119.5, 37.5],
    [122.5, 37.2],
    [120.5, 35.5],
    [120.0, 34.0],
    [121.9, 31.2],
    [121.5, 28.5],
    [119.5, 25.5],
    [116.5, 23.2],
    [114.0, 22.2],
    [110.5, 20.5],
    [108.5, 21.5],
    [106.0, 20.5],
    [107.0, 17.0],
    [109.2, 13.0],
    [107.0, 10.3],
    [104.8, 8.7],
    [103.5, 10.5],
    [101.0, 13.2],
    [100.0, 11.5],
    [101.0, 7.5],
    [103.5, 3.8],
    [103.9, 1.3],
    [102.5, 2.2],
    [100.2, 5.4],
    [98.4, 8.5],
    [98.5, 13.5],
    [97.0, 16.5],
    [94.5, 16.0],
    [93.0, 20.5],
    [91.8, 22.3],
    [88.8, 21.8],
    [86.5, 20.3],
    [83.0, 17.5],
    [80.3, 13.1],
    [79.8, 10.2],
    [77.5, 8.1],
    [75.5, 11.5],
    [73.5, 15.5],
    [72.8, 19.1],
    [72.5, 21.6],
    [70.0, 20.8],
    [69.0, 22.8],
    [67.0, 24.8],
    [61.5, 25.2],
    [56.5, 26.8],
    [52.5, 27.5],
    [48.8, 30.0],
    [48.5, 28.5],
    [50.2, 26.0],
    [51.5, 25.0],
    [54.5, 24.4],
    [56.4, 25.8],
    [59.8, 22.5],
    [55.0, 17.5],
    [48.0, 14.5],
    [43.4, 12.6],
    [41.0, 18.0],
    [39.0, 22.0],
    [35.5, 28.0],
    [34.8, 29.5],
    [33.5, 28.0],
    [32.5, 30.0],
    [32.5, 31.2],
    [34.8, 32.0],
    [35.8, 35.8],
    [36.0, 36.8],
    [33.5, 36.2],
    [30.5, 36.5],
    [27.2, 37.0],
    [26.5, 40.0],
    [29.0, 41.2],
    [35.5, 42.0],
    [41.5, 41.5],
    [40.0, 43.5],
    [37.0, 45.0],
    [34.0, 44.5],
    [32.5, 46.2],
    [30.5, 46.2],
    [28.8, 44.5],
    [27.8, 42.0],
    [26.5, 40.8],
    [23.5, 40.5],
    [22.8, 39.2],
    [24.0, 38.0],
    [22.5, 36.5],
    [21.2, 38.2],
    [20.0, 40.0],
    [19.0, 42.0],
    [15.5, 44.0],
    [13.8, 45.6],
    [12.3, 45.4],
    [13.8, 43.5],
    [16.0, 41.8],
    [18.4, 40.1],
    [16.8, 40.3],
    [16.2, 38.0],
    [15.6, 38.2],
    [14.2, 40.8],
    [12.2, 41.9],
    [10.3, 43.8],
    [8.8, 44.4],
    [5.3, 43.3],
    [3.2, 42.4],
    [0.8, 40.8],
    [-0.5, 38.0],
    [-2.2, 36.8],
  ],
  // Novaya Zemlya
  [
    [53.0, 71.0],
    [58.0, 75.0],
    [67.0, 76.8],
    [64.0, 74.5],
    [57.0, 71.5],
  ],
  // Sicily & Sardinia/Corsica
  [
    [12.4, 37.8],
    [15.6, 38.2],
    [15.1, 36.7],
    [13.5, 37.2],
  ],
  [
    [8.2, 39.0],
    [8.3, 41.2],
    [9.7, 41.0],
    [9.6, 39.1],
  ],
  [
    [8.6, 41.4],
    [8.8, 42.9],
    [9.5, 42.7],
    [9.4, 41.4],
  ],
  // Africa
  [
    [32.3, 31.2],
    [33.5, 27.8],
    [36.0, 24.0],
    [38.5, 19.0],
    [41.0, 15.0],
    [43.2, 12.4],
    [45.0, 10.5],
    [51.3, 11.8],
    [49.0, 6.5],
    [45.0, 2.0],
    [41.0, -2.0],
    [39.5, -7.0],
    [40.5, -14.5],
    [35.0, -20.0],
    [35.5, -24.5],
    [32.8, -27.5],
    [30.5, -31.0],
    [26.0, -34.0],
    [20.0, -34.8],
    [18.3, -34.0],
    [16.5, -28.5],
    [14.5, -22.5],
    [12.0, -16.5],
    [13.2, -9.0],
    [11.8, -4.5],
    [9.2, -0.5],
    [9.6, 4.0],
    [6.0, 4.3],
    [3.4, 6.4],
    [-2.0, 4.8],
    [-7.5, 4.4],
    [-11.5, 6.8],
    [-15.5, 11.5],
    [-17.4, 14.7],
    [-16.2, 20.5],
    [-13.5, 27.5],
    [-9.8, 30.5],
    [-7.6, 33.6],
    [-5.8, 35.8],
    [-1.5, 35.4],
    [3.0, 36.8],
    [10.2, 37.1],
    [11.0, 33.5],
    [15.5, 32.0],
    [20.0, 32.5],
    [25.0, 31.8],
    [30.0, 31.2],
  ],
  // Madagascar
  [
    [43.8, -25.2],
    [44.2, -20.0],
    [46.5, -15.5],
    [49.2, -12.0],
    [50.3, -15.5],
    [47.2, -25.0],
  ],
  // Sri Lanka
  [
    [79.8, 9.7],
    [81.8, 7.6],
    [80.7, 5.9],
    [79.8, 7.2],
  ],
  // Sakhalin
  [
    [142.0, 46.2],
    [142.2, 54.0],
    [143.5, 53.5],
    [143.2, 46.5],
  ],
  // Japan (Hokkaido, Honshu, Kyushu)
  [
    [140.0, 41.5],
    [141.6, 45.4],
    [145.6, 43.4],
    [143.4, 42.0],
    [141.0, 42.2],
  ],
  [
    [130.9, 34.0],
    [132.5, 35.4],
    [136.5, 36.8],
    [139.0, 38.0],
    [140.5, 41.2],
    [141.8, 40.5],
    [141.0, 37.8],
    [140.8, 35.7],
    [139.6, 35.2],
    [136.8, 34.4],
    [135.2, 33.8],
    [132.0, 34.0],
  ],
  [
    [129.8, 33.4],
    [131.6, 33.8],
    [131.5, 31.4],
    [130.2, 31.2],
  ],
  // Taiwan & Hainan
  [
    [120.2, 22.0],
    [121.6, 25.3],
    [122.0, 24.4],
    [120.9, 21.9],
  ],
  [
    [108.7, 18.6],
    [110.9, 20.0],
    [111.0, 18.4],
    [109.2, 18.2],
  ],
  // Philippines (Luzon & Mindanao)
  [
    [120.0, 14.5],
    [120.7, 18.5],
    [122.5, 18.0],
    [122.6, 15.0],
    [124.0, 13.0],
    [122.2, 13.5],
  ],
  [
    [122.0, 7.0],
    [124.2, 8.6],
    [126.4, 9.6],
    [126.4, 6.8],
    [124.5, 5.8],
    [123.2, 7.5],
  ],
  // Indonesia & Papua
  [
    [95.3, 5.5],
    [99.2, 3.6],
    [103.5, 0.5],
    [105.8, -5.8],
    [103.8, -5.4],
    [100.5, -1.5],
    [97.5, 2.0],
  ],
  [
    [105.5, -6.4],
    [110.5, -6.8],
    [114.5, -8.2],
    [114.2, -8.6],
    [109.5, -7.8],
    [105.8, -6.9],
  ],
  [
    [109.0, 1.5],
    [113.5, 3.5],
    [117.2, 6.8],
    [119.0, 5.2],
    [117.8, 1.0],
    [116.2, -3.6],
    [111.5, -3.2],
    [109.5, -1.2],
  ],
  [
    [119.2, -5.4],
    [119.8, -1.5],
    [121.0, 1.0],
    [125.0, 1.5],
    [123.5, 0.2],
    [121.5, -1.8],
    [122.8, -4.6],
    [120.5, -4.0],
  ],
  [
    [131.0, -1.2],
    [134.5, -1.5],
    [139.0, -2.5],
    [144.5, -4.0],
    [147.8, -6.8],
    [150.6, -10.3],
    [148.0, -10.1],
    [143.5, -8.2],
    [138.8, -8.0],
    [135.5, -4.5],
    [132.5, -3.6],
  ],
  // Australia & Tasmania
  [
    [113.5, -22.5],
    [115.0, -21.0],
    [122.2, -17.5],
    [126.0, -14.2],
    [130.8, -12.4],
    [136.5, -12.2],
    [135.8, -15.2],
    [139.5, -17.5],
    [141.5, -15.5],
    [142.5, -10.8],
    [145.5, -15.5],
    [149.0, -20.8],
    [153.2, -26.5],
    [153.5, -29.0],
    [150.5, -35.5],
    [149.8, -37.5],
    [146.5, -38.8],
    [141.0, -38.2],
    [138.2, -35.5],
    [135.5, -34.8],
    [131.5, -31.8],
    [126.0, -32.2],
    [121.8, -33.9],
    [115.1, -34.3],
    [115.5, -31.5],
    [113.5, -26.0],
  ],
  [
    [144.8, -40.8],
    [148.3, -40.9],
    [147.8, -43.2],
    [146.0, -43.6],
    [145.1, -42.2],
  ],
  // New Zealand
  [
    [172.7, -34.5],
    [174.5, -36.5],
    [178.5, -37.7],
    [177.2, -39.5],
    [175.3, -41.5],
    [174.7, -41.2],
    [174.0, -39.2],
    [174.6, -37.0],
  ],
  [
    [172.7, -40.6],
    [174.3, -41.5],
    [172.8, -43.8],
    [170.5, -45.8],
    [167.8, -46.5],
    [166.5, -45.7],
    [168.5, -44.0],
    [171.2, -42.2],
  ],
];

const WORLD_WATER_CUTOUTS: readonly (readonly LonLat[])[] = [
  // Caspian Sea
  [
    [47.2, 46.2],
    [53.2, 46.0],
    [53.6, 40.5],
    [53.8, 37.2],
    [49.2, 37.6],
    [48.5, 41.8],
    [47.2, 44.5],
  ],
  // Great Lakes
  [
    [-92.0, 46.8],
    [-88.0, 48.8],
    [-84.5, 47.0],
    [-82.5, 45.8],
    [-80.5, 44.5],
    [-82.5, 43.2],
    [-86.8, 42.0],
    [-87.5, 45.0],
    [-89.5, 46.8],
  ],
];

function computeBounds(polys: readonly (readonly LonLat[])[]) {
  return polys.map((poly) => {
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (let i = 0; i < poly.length; i++) {
      const [x, y] = poly[i];
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    return { poly, minX, maxX, minY, maxY };
  });
}

const LAND_BOUNDS = computeBounds(WORLD_LAND_POLYGONS);
const WATER_BOUNDS = computeBounds(WORLD_WATER_CUTOUTS);

function pointInPolygon(
  x: number,
  y: number,
  poly: readonly LonLat[],
): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const yi = poly[i][1];
    const xj = poly[j][0];
    const yj = poly[j][1];
    const intersect =
      yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function isLandPoint(lon: number, lat: number): boolean {
  let hitLand = false;
  for (let i = 0; i < LAND_BOUNDS.length; i++) {
    const b = LAND_BOUNDS[i];
    if (lon < b.minX || lon > b.maxX || lat < b.minY || lat > b.maxY) continue;
    if (pointInPolygon(lon, lat, b.poly)) {
      hitLand = true;
      break;
    }
  }
  if (!hitLand) return false;

  for (let i = 0; i < WATER_BOUNDS.length; i++) {
    const b = WATER_BOUNDS[i];
    if (lon < b.minX || lon > b.maxX || lat < b.minY || lat > b.maxY) continue;
    if (pointInPolygon(lon, lat, b.poly)) return false;
  }
  return true;
}

/**
 * Center-point rasterization with 6-tier multi-shade neutral variation
 * and per-row index bounds for fast localized hover illumination.
 */
function rasterizeWorldGrid(cols: number, rows: number): RasterizedGrid {
  const occupied = new Uint8Array(cols * rows);

  for (let row = 0; row < rows; row++) {
    const v = (row + 0.5) / rows;
    for (let col = 0; col < cols; col++) {
      const u = (col + 0.5) / cols;
      const [lon, lat] = unprojectFromUv(u, v);
      if (isLandPoint(lon, lat)) {
        occupied[row * cols + col] = 1;
      }
    }
  }

  const cells: LandCell[] = [];
  const rowStart = new Int32Array(rows);
  const rowEnd = new Int32Array(rows);

  // Normalize noise frequency to grid resolution so shading reads consistently across breakpoints
  const freq = 25.5 / cols;

  for (let row = 0; row < rows; row++) {
    rowStart[row] = cells.length;
    for (let col = 0; col < cols; col++) {
      const idx = row * cols + col;
      if (!occupied[idx]) continue;

      const isInterior =
        col > 0 &&
        col < cols - 1 &&
        row > 0 &&
        row < rows - 1 &&
        occupied[idx - 1] === 1 &&
        occupied[idx + 1] === 1 &&
        occupied[idx - cols] === 1 &&
        occupied[idx + cols] === 1;

      const isDeepInterior =
        isInterior &&
        occupied[idx - cols - 1] === 1 &&
        occupied[idx - cols + 1] === 1 &&
        occupied[idx + cols - 1] === 1 &&
        occupied[idx + cols + 1] === 1;

      const macro = smoothNoise2d(col * freq, row * freq);
      const micro = hash2d(col, row);
      const combined = macro * 0.52 + micro * 0.48;

      let shade: 0 | 1 | 2 | 3 | 4 | 5;
      if (!isInterior) {
        shade = combined > 0.56 ? 1 : 0;
      } else if (!isDeepInterior) {
        shade = (1 + Math.min(2, Math.floor(combined * 3))) as 1 | 2 | 3;
      } else {
        shade = (1 + Math.min(4, Math.floor(combined * 5))) as
          1 | 2 | 3 | 4 | 5;
      }

      const waveDelay = (col / cols) * 0.5 + (row / rows) * 0.16;
      cells.push({ col, row, shade, waveDelay });
    }
    rowEnd[row] = cells.length;
  }

  return { cells, rowStart, rowEnd };
}

function resolvePlace(
  loc: PixelMapLocation,
): { lat: number; lng: number; countryCode: string | null } | null {
  let inferredCode: string | null = loc.countryCode
    ? loc.countryCode.trim().toUpperCase()
    : null;

  const candidates = [loc.place, loc.label, loc.region].filter(
    (s): s is string => typeof s === "string" && s.trim().length > 0,
  );

  let matchedEntry: readonly [number, number, string] | null = null;
  for (const raw of candidates) {
    const key = raw.trim().toLowerCase();
    if (PLACE_COORDINATES[key]) {
      matchedEntry = PLACE_COORDINATES[key];
      break;
    }
    const parts = key.split(",").map((p) => p.trim());
    for (const part of parts) {
      if (PLACE_COORDINATES[part]) {
        matchedEntry = PLACE_COORDINATES[part];
        break;
      }
    }
    if (matchedEntry) break;
  }

  if (!inferredCode && matchedEntry) {
    inferredCode = matchedEntry[2];
  }

  if (typeof loc.lat === "number" && typeof loc.lng === "number") {
    return { lat: loc.lat, lng: loc.lng, countryCode: inferredCode };
  }

  if (matchedEntry) {
    return {
      lat: matchedEntry[0],
      lng: matchedEntry[1],
      countryCode: inferredCode,
    };
  }

  return null;
}

export const DEFAULT_LOCATIONS: readonly PixelMapLocation[] = [
  {
    id: "california",
    label: "California",
    place: "San Francisco",
    region: "US West",
    description: "Primary West Coast edge cluster.",
  },
  {
    id: "london",
    label: "London",
    place: "London",
    region: "United Kingdom",
    description: "European routing hub & read replicas.",
  },
  {
    id: "zurich",
    label: "Zurich",
    place: "Zurich",
    region: "Switzerland",
  },
  {
    id: "west-bengal",
    label: "West Bengal",
    place: "Kolkata",
    region: "Kolkata, India",
    description: "South Asia engineering node.",
  },
  {
    id: "tokyo",
    label: "Tokyo",
    place: "Tokyo",
    region: "Japan",
    description: "APAC compute & low-latency sync.",
  },
];

export function PixelWorldMap({
  locations = DEFAULT_LOCATIONS,
  theme = "light",
  pixelShape = "square",
  density = "default",
  defaultActiveId,
  interactive = true,
  onLocationSelect,
  className = "",
}: PixelWorldMapProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pinRefs = useRef<(HTMLDivElement | null)[]>([]);
  const closeTimerRef = useRef<number | null>(null);

  const [stageSize, setStageSize] = useState({ width: 900, height: 432 });

  useIsomorphicLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const updateSize = () => {
      const rect = stage.getBoundingClientRect();
      const w = Math.round(rect.width);
      const h = Math.round(rect.height);
      if (w > 0 && h > 0) {
        setStageSize((prev) =>
          prev.width === w && prev.height === h
            ? prev
            : { width: w, height: h },
        );
      }
    };

    updateSize();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(updateSize);
    ro.observe(stage);
    return () => ro.disconnect();
  }, []);

  const sizeTier = getSizeTier(stageSize.width);
  const pinMetrics = PIN_METRICS[sizeTier];
  const [cols, rows] = getResponsiveGridDims(sizeTier, density);
  const grid = useMemo(() => rasterizeWorldGrid(cols, rows), [cols, rows]);

  const resolvedLocations = useMemo<ResolvedLocation[]>(() => {
    const out: ResolvedLocation[] = [];
    locations.forEach((loc, idx) => {
      const resolved = resolvePlace(loc);
      if (!resolved) return;
      const { lat, lng, countryCode } = resolved;
      const [rawU, rawV] = projectToUv(lng, lat);
      const col = clamp(Math.floor(rawU * cols), 0, cols - 1);
      const row = clamp(Math.floor(rawV * rows), 0, rows - 1);
      out.push({
        id: loc.id ?? `${loc.label.toLowerCase().replace(/\s+/g, "-")}-${idx}`,
        raw: loc,
        countryCode,
        lat,
        lng,
        col,
        row,
        u: (col + 0.5) / cols,
        v: (row + 0.5) / rows,
      });
    });
    return out;
  }, [cols, locations, rows]);

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [lockedId, setLockedId] = useState<string | null>(
    defaultActiveId ?? null,
  );

  const activeId = hoveredId ?? lockedId;
  const activeLocation = useMemo(
    () => resolvedLocations.find((l) => l.id === activeId) ?? null,
    [activeId, resolvedLocations],
  );

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const scheduleHoverClear = useCallback(() => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setHoveredId(null);
      closeTimerRef.current = null;
    }, 65);
  }, [clearCloseTimer]);

  useEffect(() => clearCloseTimer, [clearCloseTimer]);

  useEffect(() => {
    if (!lockedId) return;
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        setLockedId(null);
        setHoveredId(null);
      }
    };
    const onPointerDownOutside = (e: globalThis.PointerEvent) => {
      const stage = stageRef.current;
      if (stage && !stage.contains(e.target as Node)) {
        setLockedId(null);
        setHoveredId(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDownOutside);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDownOutside);
    };
  }, [lockedId]);

  const activeLocRef = useRef<ResolvedLocation | null>(activeLocation);
  const wakeRenderRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    activeLocRef.current = activeLocation;
    wakeRenderRef.current?.();
  }, [activeLocation]);

  // Container-responsive multi-shade pixel renderer with offscreen base cache
  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { cells: landCells, rowStart, rowEnd } = grid;

    let disposed = false;
    let width = 1;
    let height = 1;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const isDark = theme === "dark";
    const baseRgb = isDark ? "244, 244, 245" : "24, 24, 27";
    const shadeAlphas = isDark ? SHADE_ALPHAS_DARK : SHADE_ALPHAS_LIGHT;
    const shadeStyles = shadeAlphas.map((a) => `rgba(${baseRgb}, ${a})`);
    const highlightRgb: readonly [number, number, number] = isDark
      ? [244, 244, 245]
      : [24, 24, 27];

    const baseCanvas = document.createElement("canvas");
    const baseCtx = baseCanvas.getContext("2d");

    const pointer = {
      x: -9999,
      y: -9999,
      targetX: -9999,
      targetY: -9999,
      strength: 0,
      targetStrength: 0,
    };

    let rafId = 0;
    let isVisible = !document.hidden;
    let isInViewport = true;
    let hasEnteredView = false;
    let revealProgress = prefersReducedMotion ? 1 : 0;
    let lastTime = performance.now();

    const getCellMetrics = () => {
      const cellW = width / cols;
      const cellH = height / rows;
      const cell = Math.min(cellW, cellH);
      // Keep crisp negative space between pixels on mobile AND desktop
      const drawSize = clamp(cell * 0.64, 1.05, 3.1);
      return { cellW, cellH, cell, drawSize };
    };

    const plotPixel = (
      targetCtx: CanvasRenderingContext2D,
      cx: number,
      cy: number,
      size: number,
    ) => {
      if (pixelShape === "dot") {
        targetCtx.beginPath();
        targetCtx.arc(cx, cy, size * 0.52, 0, Math.PI * 2);
        targetCtx.fill();
      } else {
        targetCtx.fillRect(cx - size * 0.5, cy - size * 0.5, size, size);
      }
    };

    const bakeBaseMap = () => {
      if (!baseCtx) return;
      baseCanvas.width = Math.round(width * dpr);
      baseCanvas.height = Math.round(height * dpr);
      baseCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      baseCtx.clearRect(0, 0, width, height);

      const { cellW, cellH, drawSize } = getCellMetrics();

      for (let tier = 0; tier < 6; tier++) {
        baseCtx.fillStyle = shadeStyles[tier];
        for (let i = 0; i < landCells.length; i++) {
          const c = landCells[i];
          if (c.shade !== tier) continue;
          plotPixel(
            baseCtx,
            (c.col + 0.5) * cellW,
            (c.row + 0.5) * cellH,
            drawSize,
          );
        }
      }
    };

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bakeBaseMap();
    };

    const paintRadialLift = (
      originX: number,
      originY: number,
      radius: number,
      maxAlpha: number,
      cubicSmooth: boolean,
      cellW: number,
      cellH: number,
      drawSize: number,
    ) => {
      const r2 = radius * radius;
      const minRow = clamp(Math.floor((originY - radius) / cellH), 0, rows - 1);
      const maxRow = clamp(Math.ceil((originY + radius) / cellH), 0, rows - 1);

      for (let row = minRow; row <= maxRow; row++) {
        const cy = (row + 0.5) * cellH;
        const dy = cy - originY;
        const dy2 = dy * dy;
        const start = rowStart[row];
        const end = rowEnd[row];
        for (let i = start; i < end; i++) {
          const cx = (landCells[i].col + 0.5) * cellW;
          const dx = cx - originX;
          if (dx > radius || dx < -radius) continue;
          const d2 = dx * dx + dy2;
          if (d2 >= r2) continue;
          const t = 1 - Math.sqrt(d2) / radius;
          const smooth = cubicSmooth ? t * t * (3 - 2 * t) : t * t;
          ctx.fillStyle = `rgba(${highlightRgb[0]}, ${highlightRgb[1]}, ${highlightRgb[2]}, ${smooth * maxAlpha})`;
          plotPixel(ctx, cx, cy, drawSize + smooth * 0.35);
        }
      }
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      const { cellW, cellH, cell, drawSize } = getCellMetrics();

      if (revealProgress < 0.999) {
        for (let i = 0; i < landCells.length; i++) {
          const c = landCells[i];
          const local = clamp((revealProgress - c.waveDelay) / 0.26, 0, 1);
          if (local <= 0.005) continue;
          const ease = local * local * (3 - 2 * local);
          const alpha = shadeAlphas[c.shade] * ease;
          ctx.fillStyle = `rgba(${baseRgb}, ${alpha})`;
          plotPixel(
            ctx,
            (c.col + 0.5) * cellW,
            (c.row + 0.5) * cellH,
            drawSize * (0.75 + 0.25 * ease),
          );
        }
      } else {
        ctx.drawImage(baseCanvas, 0, 0, width, height);
      }

      if (interactive && pointer.strength > 0.008) {
        const hoverRadius = clamp(width * 0.075, 28, 82);
        paintRadialLift(
          pointer.x,
          pointer.y,
          hoverRadius,
          pointer.strength * (isDark ? 0.24 : 0.22),
          true,
          cellW,
          cellH,
          drawSize,
        );
      }

      const activeLoc = activeLocRef.current;
      if (activeLoc) {
        const activeRadius = clamp(cell * 6.5, 16, 38);
        paintRadialLift(
          activeLoc.u * width,
          activeLoc.v * height,
          activeRadius,
          isDark ? 0.4 : 0.34,
          false,
          cellW,
          cellH,
          drawSize,
        );
      }
    };

    const tick = (now: number) => {
      if (disposed || !isVisible || !isInViewport) {
        rafId = 0;
        return;
      }

      const dt = clamp((now - lastTime) / 1000, 0.001, 0.045);
      lastTime = now;

      let needsNextFrame = false;

      if (hasEnteredView && revealProgress < 1) {
        revealProgress = prefersReducedMotion
          ? 1
          : Math.min(1, revealProgress + dt / 0.8);
        if (revealProgress < 1) needsNextFrame = true;
      }

      if (interactive && !prefersReducedMotion) {
        const follow = 1 - Math.exp(-13 * dt);
        pointer.x += (pointer.targetX - pointer.x) * follow;
        pointer.y += (pointer.targetY - pointer.y) * follow;

        const diff = pointer.targetStrength - pointer.strength;
        if (Math.abs(diff) > 0.004) {
          const rate = diff > 0 ? 8.5 : 5;
          pointer.strength += diff * Math.min(1, dt * rate);
          needsNextFrame = true;
        } else {
          pointer.strength = pointer.targetStrength;
        }

        if (
          pointer.strength > 0.01 &&
          Math.hypot(pointer.targetX - pointer.x, pointer.targetY - pointer.y) >
            0.4
        ) {
          needsNextFrame = true;
        }
      }

      drawFrame();

      if (needsNextFrame) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const wakeLoop = () => {
      if (disposed || !isVisible || !isInViewport) return;
      if (rafId !== 0) return;
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    wakeRenderRef.current = wakeLoop;

    const onPointerMove = (e: globalThis.PointerEvent) => {
      if (!interactive || prefersReducedMotion || e.pointerType === "touch") {
        return;
      }
      const rect = stage.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const inside = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height;

      if (!inside) {
        if (pointer.targetStrength !== 0) {
          pointer.targetStrength = 0;
          wakeLoop();
        }
        return;
      }

      if (pointer.strength < 0.02) {
        pointer.x = x;
        pointer.y = y;
      }
      pointer.targetX = x;
      pointer.targetY = y;
      pointer.targetStrength = 1;
      wakeLoop();
    };

    const onPointerLeave = () => {
      if (pointer.targetStrength !== 0) {
        pointer.targetStrength = 0;
        wakeLoop();
      }
    };

    const onVisibilityChange = () => {
      isVisible = !document.hidden;
      if (isVisible) wakeLoop();
      else stopLoop();
    };

    resize();

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            resize();
            drawFrame();
          })
        : null;
    resizeObserver?.observe(stage);

    const intersectionObserver =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              const intersecting = entries[0]?.isIntersecting ?? true;
              isInViewport = intersecting;
              if (intersecting) {
                hasEnteredView = true;
                wakeLoop();
              } else {
                stopLoop();
              }
            },
            { threshold: 0.05 },
          )
        : null;
    intersectionObserver?.observe(stage);
    if (!intersectionObserver) {
      hasEnteredView = true;
      wakeLoop();
    }

    document.addEventListener("visibilitychange", onVisibilityChange);
    if (interactive) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      stage.addEventListener("pointerleave", onPointerLeave);
    }

    return () => {
      disposed = true;
      wakeRenderRef.current = null;
      stopLoop();
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pointermove", onPointerMove);
      stage.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [cols, grid, interactive, pixelShape, prefersReducedMotion, rows, theme]);

  const handlePinKeyDown = (
    e: KeyboardEvent<HTMLDivElement>,
    idx: number,
    loc: ResolvedLocation,
  ) => {
    const count = resolvedLocations.length;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setLockedId((prev) => {
        const next = prev === loc.id ? null : loc.id;
        if (next) onLocationSelect?.(loc.raw);
        return next;
      });
      setHoveredId(null);
      return;
    }
    if (count < 2) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      const next = (idx + 1) % count;
      setLockedId(resolvedLocations[next].id);
      setHoveredId(null);
      pinRefs.current[next]?.focus();
      onLocationSelect?.(resolvedLocations[next].raw);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      const prev = (idx - 1 + count) % count;
      setLockedId(resolvedLocations[prev].id);
      setHoveredId(null);
      pinRefs.current[prev]?.focus();
      onLocationSelect?.(resolvedLocations[prev].raw);
    }
  };

  const isDark = theme === "dark";

  return (
    <div
      role="region"
      aria-label="Interactive pixel world map"
      className={`relative w-full font-sans select-none ${className}`.trim()}
    >
      <div
        ref={stageRef}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            setLockedId(null);
            setHoveredId(null);
          }
        }}
        className="relative aspect-[300/144] w-full touch-manipulation"
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none block h-full w-full"
        />

        {resolvedLocations.map((loc, idx) => (
          <MorphingFlagPin
            key={loc.id}
            refCallback={(el) => {
              pinRefs.current[idx] = el;
            }}
            location={loc}
            isActive={activeId === loc.id}
            hasOtherActive={activeId !== null && activeId !== loc.id}
            isDark={isDark}
            metrics={pinMetrics}
            stageSize={stageSize}
            reducedMotion={prefersReducedMotion}
            onPointerEnter={() => {
              clearCloseTimer();
              setHoveredId(loc.id);
            }}
            onPointerLeave={scheduleHoverClear}
            onFocus={() => {
              clearCloseTimer();
              setHoveredId(loc.id);
            }}
            onBlur={() => {
              setHoveredId(null);
            }}
            onToggle={() => {
              clearCloseTimer();
              setLockedId((prev) => {
                const next = prev === loc.id ? null : loc.id;
                if (next) onLocationSelect?.(loc.raw);
                return next;
              });
              setHoveredId(null);
            }}
            onKeyDown={(e) => handlePinKeyDown(e, idx, loc)}
          />
        ))}
      </div>
    </div>
  );
}

/**
 * Single continuous white teardrop pin anchored by its tip at (u, v).
 * Scales cleanly across mobile/tablet/desktop and clamps its expanded card
 * strictly inside the stage bounds horizontally and vertically without text reflow.
 */
function MorphingFlagPin({
  refCallback,
  location,
  isActive,
  hasOtherActive,
  isDark,
  metrics,
  stageSize,
  reducedMotion,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  onToggle,
  onKeyDown,
}: Readonly<{
  refCallback: (el: HTMLDivElement | null) => void;
  location: ResolvedLocation;
  isActive: boolean;
  hasOtherActive: boolean;
  isDark: boolean;
  metrics: PinMetrics;
  stageSize: { width: number; height: number };
  reducedMotion: boolean;
  onPointerEnter: () => void;
  onPointerLeave: () => void;
  onFocus: () => void;
  onBlur: () => void;
  onToggle: () => void;
  onKeyDown: (e: KeyboardEvent<HTMLDivElement>) => void;
}>) {
  const { raw, countryCode, u, v } = location;
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [expandedSize, setExpandedSize] = useState({ width: 172, height: 52 });

  const {
    tier,
    collapsedSize,
    flagSize,
    beakWidth,
    beakHeight,
    beakTipHeight,
    padX,
    padY,
    padRight,
    expandedRadius,
    stagePadX,
    stagePadY,
  } = metrics;

  const isMobile = tier === "mobile";

  // Constrain text width relative to actual container width so even 320px screens never overflow
  const maxCardWidth = Math.max(
    136,
    Math.min(
      isMobile ? 192 : tier === "tablet" ? 204 : 216,
      stageSize.width - stagePadX * 2,
    ),
  );
  const gapSize = isMobile ? 8 : 10;
  const maxTextWidth = Math.max(
    84,
    maxCardWidth - padX - padRight - flagSize - gapSize,
  );

  useIsomorphicLayoutEffect(() => {
    const el = contentRef.current;
    if (!el) return;

    const measure = () => {
      const w = Math.min(Math.ceil(el.offsetWidth), maxCardWidth);
      const h = Math.ceil(el.offsetHeight);
      if (w > 0 && h > 0) {
        setExpandedSize((prev) =>
          prev.width === w && prev.height === h
            ? prev
            : { width: w, height: h },
        );
      }
    };

    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [
    maxCardWidth,
    maxTextWidth,
    tier,
    raw.label,
    raw.region,
    raw.description,
    raw.href,
  ]);

  const hasSubtext = Boolean(raw.region || raw.description || raw.href);

  // Exact pixel position of this pin's tip inside the stage
  const pinX = u * stageSize.width;
  const pinY = v * stageSize.height;

  // 1. Horizontal clamping: keep expanded card strictly inside [stagePadX, stageSize.width - stagePadX]
  const idealLeft = pinX - expandedSize.width * 0.5;
  const maxLeft = Math.max(
    stagePadX,
    stageSize.width - stagePadX - expandedSize.width,
  );
  const clampedLeft = clamp(idealLeft, stagePadX, maxLeft);
  const shiftX = clampedLeft - idealLeft;

  // 2. Vertical clamping: keep expanded card strictly inside [stagePadY, stageSize.height - stagePadY]
  const idealTop = pinY - beakTipHeight - expandedSize.height;
  const minShiftY = Math.max(0, stagePadY - idealTop);
  const maxShiftY = Math.max(
    0,
    stageSize.height - stagePadY - (pinY - beakTipHeight),
  );
  const shiftY = clamp(minShiftY, 0, maxShiftY);

  // Keep beak fused whenever the expanded card's flat bottom still sits cleanly on top of the beak
  const beakClearance = expandedRadius + beakWidth * 0.45;
  const beakFitsCardBottom =
    pinX >= clampedLeft + beakClearance &&
    pinX <= clampedLeft + expandedSize.width - beakClearance;
  const showBeakWhenActive = shiftY <= 2 && beakFitsCardBottom;

  // Center the circular flag inside the collapsed circle at every responsive tier
  const collapsedInset = (collapsedSize - flagSize) * 0.5;
  const contentCollapsedX = collapsedInset - padX;
  const contentCollapsedY = collapsedInset - padY;

  const shellTransition = reducedMotion ? { duration: 0.12 } : SHELL_SPRING;
  const ringStroke = isDark
    ? "rgba(255, 255, 255, 0.16)"
    : "rgba(24, 24, 27, 0.10)";

  const shellWidth = isActive ? expandedSize.width : collapsedSize;
  const shellHeight = isActive ? expandedSize.height : collapsedSize;
  const shellX = isActive
    ? -expandedSize.width * 0.5 + shiftX
    : -collapsedSize * 0.5;
  const shellY = isActive ? shiftY : 0;

  return (
    <div
      style={{
        left: `${(u * 100).toFixed(4)}%`,
        top: `${(v * 100).toFixed(4)}%`,
      }}
      className={`absolute h-0 w-0 transition-opacity duration-200 ${
        isActive
          ? "z-30 opacity-100"
          : hasOtherActive
            ? "z-10"
            : "z-10 opacity-100"
      }`}
      data-dimmed={hasOtherActive ? "true" : undefined}
    >
      <div
        onPointerEnter={(e) => {
          if (e.pointerType !== "touch") onPointerEnter();
        }}
        onPointerLeave={(e) => {
          if (e.pointerType !== "touch") onPointerLeave();
        }}
        style={{
          opacity: hasOtherActive ? (isMobile ? 0.36 : 0.78) : 1,
          transition: "opacity 180ms ease",
        }}
        className="relative"
      >
        {/* Generous invisible touch area around collapsed mobile pins without enlarging visuals */}
        {!isActive && isMobile ? (
          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            onClick={(e) => {
              e.stopPropagation();
              onToggle();
            }}
            style={{
              width: 38,
              height: 38,
              left: -19,
              bottom: -4,
            }}
            className="absolute z-20 cursor-pointer rounded-full bg-transparent outline-none"
          />
        ) : null}

        {/* Single morphing white shell anchored directly above the teardrop tip */}
        <motion.div
          ref={refCallback}
          role="button"
          tabIndex={0}
          aria-label={`${raw.label}${raw.region ? `, ${raw.region}` : ""}`}
          aria-expanded={isActive}
          onFocus={onFocus}
          onBlur={onBlur}
          onClick={(e) => {
            e.stopPropagation();
            onToggle();
          }}
          onKeyDown={onKeyDown}
          initial={false}
          animate={{
            width: shellWidth,
            height: shellHeight,
            borderRadius: isActive ? expandedRadius : collapsedSize * 0.5,
            x: shellX,
            y: shellY,
          }}
          transition={shellTransition}
          style={{
            left: 0,
            bottom: beakTipHeight,
          }}
          className={`absolute z-10 cursor-pointer overflow-hidden bg-white text-left outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/30 ${
            isDark
              ? "shadow-[0_10px_28px_-6px_rgba(0,0,0,0.72),0_0_0_1px_rgba(255,255,255,0.16)]"
              : "shadow-[0_8px_22px_-6px_rgba(24,24,27,0.14),0_2px_6px_-2px_rgba(24,24,27,0.08),0_0_0_1px_rgba(24,24,27,0.10)]"
          }`}
        >
          {/* Fixed-layout inner layer (w-max) prevents any text re-wrapping during expand/collapse */}
          <motion.div
            ref={contentRef}
            initial={false}
            animate={{
              x: isActive ? 0 : contentCollapsedX,
              y: isActive ? 0 : contentCollapsedY,
            }}
            transition={shellTransition}
            style={{
              paddingTop: padY,
              paddingBottom: padY,
              paddingLeft: padX,
              paddingRight: padRight,
            }}
            className="absolute top-0 left-0 flex w-max items-start"
          >
            {/* Crisp circular country flag with subtle inner hairline for white-field flags */}
            <span
              style={{ width: flagSize, height: flagSize }}
              className="relative block shrink-0 overflow-hidden rounded-full after:pointer-events-none after:absolute after:inset-0 after:rounded-full after:ring-1 after:ring-black/10 after:ring-inset"
            >
              <CountryFlag code={countryCode} />
            </span>

            {/* GPU-only opacity & micro-glide — hides rapidly on collapse so text never clips */}
            <motion.div
              aria-hidden={!isActive}
              initial={false}
              animate={{
                opacity: isActive ? 1 : 0,
                x: isActive ? 0 : -4,
              }}
              transition={
                reducedMotion
                  ? { duration: 0.08 }
                  : isActive
                    ? {
                        duration: 0.18,
                        delay: 0.045,
                        ease: [0.22, 1, 0.36, 1],
                      }
                    : {
                        duration: 0.075,
                        delay: 0,
                        ease: "easeOut",
                      }
              }
              style={{
                marginLeft: gapSize,
                maxWidth: maxTextWidth,
              }}
              className={`shrink-0 ${
                isActive ? "pointer-events-auto" : "pointer-events-none"
              }`}
            >
              <div className={isMobile ? "pt-[1px]" : "pt-[2px]"}>
                <p
                  className={`truncate leading-tight font-medium tracking-[-0.015em] text-zinc-950 ${
                    isMobile ? "text-[11.5px]" : "text-[12.5px]"
                  }`}
                >
                  {raw.label}
                </p>
              </div>

              {hasSubtext ? (
                <div className="mt-0.5 space-y-0.5">
                  {raw.region ? (
                    <p
                      className={`truncate leading-snug text-zinc-500 ${
                        isMobile ? "text-[10.5px]" : "text-[11px]"
                      }`}
                    >
                      {raw.region}
                    </p>
                  ) : null}
                  {raw.description ? (
                    <p
                      className={`pt-0.5 leading-[1.36] whitespace-normal text-zinc-600 ${
                        isMobile ? "text-[10.5px]" : "text-[11.5px]"
                      }`}
                    >
                      {raw.description}
                    </p>
                  ) : null}
                  {raw.href ? (
                    <div className="pt-1">
                      <a
                        href={raw.href}
                        target="_blank"
                        rel="noreferrer"
                        tabIndex={isActive ? 0 : -1}
                        onClick={(e) => e.stopPropagation()}
                        className={`inline-flex items-center gap-1 font-medium text-zinc-900 transition-opacity hover:opacity-70 ${
                          isMobile ? "text-[10.5px]" : "text-[11px]"
                        }`}
                      >
                        <span>View details</span>
                        <svg
                          viewBox="0 0 12 12"
                          fill="none"
                          aria-hidden="true"
                          className="size-2.5"
                        >
                          <path
                            d="M3.5 8.5L8.5 3.5M8.5 3.5H4.5M8.5 3.5V7.5"
                            stroke="currentColor"
                            strokeWidth="1.4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </a>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </motion.div>
          </motion.div>
        </motion.div>

        {/* Seamless white teardrop beak pinned to exact (0, 0); fades cleanly only if card shifts over it */}
        <motion.svg
          viewBox="0 0 20 12"
          preserveAspectRatio="none"
          aria-hidden="true"
          initial={false}
          animate={{
            opacity: !isActive || showBeakWhenActive ? 1 : 0,
            scale: !isActive || showBeakWhenActive ? 1 : 0.75,
          }}
          transition={
            reducedMotion
              ? { duration: 0.08 }
              : { duration: 0.16, ease: [0.22, 1, 0.36, 1] }
          }
          style={{
            width: beakWidth,
            height: beakHeight,
            left: -beakWidth * 0.5,
            bottom: 0,
          }}
          className="pointer-events-none absolute z-20 origin-top"
        >
          <path
            d="M0.5 0 H19.5 L11.3 10.6 Q10 12.1 8.7 10.6 Z"
            fill="#FFFFFF"
          />
          <path
            d="M0.9 0.7 L8.7 10.6 Q10 12 11.3 10.6 L19.1 0.7"
            fill="none"
            stroke={ringStroke}
            strokeWidth="1.15"
            strokeLinecap="round"
          />
        </motion.svg>
      </div>
    </div>
  );
}

/**
 * Crisp zero-dependency circular country flag SVGs (renders identically across Windows/macOS/iOS/Android).
 */
function CountryFlag({ code }: Readonly<{ code: string | null }>) {
  switch (code) {
    case "US":
      return (
        <svg
          viewBox="0 0 24 24"
          shapeRendering="geometricPrecision"
          className="block size-full"
          aria-hidden="true"
        >
          <rect width="24" height="24" fill="#FFFFFF" />
          <rect y="0" width="24" height="2.2" fill="#D02F44" />
          <rect y="3.8" width="24" height="2" fill="#D02F44" />
          <rect y="7.5" width="24" height="2" fill="#D02F44" />
          <rect y="11.2" width="24" height="2" fill="#D02F44" />
          <rect y="14.9" width="24" height="2" fill="#D02F44" />
          <rect y="18.6" width="24" height="2" fill="#D02F44" />
          <rect y="22.1" width="24" height="2" fill="#D02F44" />
          <rect width="12.6" height="13.2" fill="#1E3A8A" />
          <g fill="#FFFFFF">
            <circle cx="3.2" cy="3.2" r="0.85" />
            <circle cx="6.4" cy="3.2" r="0.85" />
            <circle cx="9.6" cy="3.2" r="0.85" />
            <circle cx="4.8" cy="5.7" r="0.85" />
            <circle cx="8" cy="5.7" r="0.85" />
            <circle cx="3.2" cy="8.2" r="0.85" />
            <circle cx="6.4" cy="8.2" r="0.85" />
            <circle cx="9.6" cy="8.2" r="0.85" />
            <circle cx="4.8" cy="10.6" r="0.85" />
            <circle cx="8" cy="10.6" r="0.85" />
          </g>
        </svg>
      );

    case "IN":
      return (
        <svg
          viewBox="0 0 24 24"
          shapeRendering="geometricPrecision"
          className="block size-full"
          aria-hidden="true"
        >
          <rect width="24" height="8" y="0" fill="#FF9933" />
          <rect width="24" height="8" y="8" fill="#FFFFFF" />
          <rect width="24" height="8" y="16" fill="#138808" />
          <circle
            cx="12"
            cy="12"
            r="2.7"
            fill="none"
            stroke="#1A237E"
            strokeWidth="1"
          />
          <circle cx="12" cy="12" r="0.7" fill="#1A237E" />
          <g stroke="#1A237E" strokeWidth="0.5">
            <line x1="12" y1="9.4" x2="12" y2="14.6" />
            <line x1="9.4" y1="12" x2="14.6" y2="12" />
            <line x1="10.2" y1="10.2" x2="13.8" y2="13.8" />
            <line x1="13.8" y1="10.2" x2="10.2" y2="13.8" />
          </g>
        </svg>
      );

    case "GB":
      return (
        <svg
          viewBox="0 0 24 24"
          shapeRendering="geometricPrecision"
          className="block size-full"
          aria-hidden="true"
        >
          <rect width="24" height="24" fill="#012169" />
          <path d="M0 0L24 24M24 0L0 24" stroke="#FFFFFF" strokeWidth="4.4" />
          <path d="M0 0L24 24M24 0L0 24" stroke="#C8102E" strokeWidth="2" />
          <path d="M12 0V24M0 12H24" stroke="#FFFFFF" strokeWidth="6" />
          <path d="M12 0V24M0 12H24" stroke="#C8102E" strokeWidth="3.4" />
        </svg>
      );

    case "CH":
      return (
        <svg
          viewBox="0 0 24 24"
          shapeRendering="geometricPrecision"
          className="block size-full"
          aria-hidden="true"
        >
          <rect width="24" height="24" fill="#D52B1E" />
          <rect
            x="9.6"
            y="4.8"
            width="4.8"
            height="14.4"
            rx="0.4"
            fill="#FFFFFF"
          />
          <rect
            x="4.8"
            y="9.6"
            width="14.4"
            height="4.8"
            rx="0.4"
            fill="#FFFFFF"
          />
        </svg>
      );

    case "JP":
      return (
        <svg
          viewBox="0 0 24 24"
          shapeRendering="geometricPrecision"
          className="block size-full"
          aria-hidden="true"
        >
          <rect width="24" height="24" fill="#FFFFFF" />
          <circle cx="12" cy="12" r="5.6" fill="#BC002D" />
        </svg>
      );

    case "DE":
      return (
        <svg
          viewBox="0 0 24 24"
          shapeRendering="geometricPrecision"
          className="block size-full"
          aria-hidden="true"
        >
          <rect width="24" height="8" y="0" fill="#18181B" />
          <rect width="24" height="8" y="8" fill="#DD0000" />
          <rect width="24" height="8" y="16" fill="#FFCE00" />
        </svg>
      );

    case "FR":
      return (
        <svg
          viewBox="0 0 24 24"
          shapeRendering="geometricPrecision"
          className="block size-full"
          aria-hidden="true"
        >
          <rect width="8" height="24" x="0" fill="#002395" />
          <rect width="8" height="24" x="8" fill="#FFFFFF" />
          <rect width="8" height="24" x="16" fill="#ED2939" />
        </svg>
      );

    case "IT":
      return (
        <svg
          viewBox="0 0 24 24"
          shapeRendering="geometricPrecision"
          className="block size-full"
          aria-hidden="true"
        >
          <rect width="8" height="24" x="0" fill="#009246" />
          <rect width="8" height="24" x="8" fill="#FFFFFF" />
          <rect width="8" height="24" x="16" fill="#CE2B37" />
        </svg>
      );

    case "IE":
      return (
        <svg
          viewBox="0 0 24 24"
          shapeRendering="geometricPrecision"
          className="block size-full"
          aria-hidden="true"
        >
          <rect width="8" height="24" x="0" fill="#169B62" />
          <rect width="8" height="24" x="8" fill="#FFFFFF" />
          <rect width="8" height="24" x="16" fill="#FF883E" />
        </svg>
      );

    case "NL":
      return (
        <svg
          viewBox="0 0 24 24"
          shapeRendering="geometricPrecision"
          className="block size-full"
          aria-hidden="true"
        >
          <rect width="24" height="8" y="0" fill="#AE1C28" />
          <rect width="24" height="8" y="8" fill="#FFFFFF" />
          <rect width="24" height="8" y="16" fill="#21468B" />
        </svg>
      );

    case "ES":
      return (
        <svg
          viewBox="0 0 24 24"
          shapeRendering="geometricPrecision"
          className="block size-full"
          aria-hidden="true"
        >
          <rect width="24" height="6" y="0" fill="#AA151B" />
          <rect width="24" height="12" y="6" fill="#F1BF00" />
          <rect width="24" height="6" y="18" fill="#AA151B" />
          <rect
            x="6.5"
            y="9.2"
            width="3.2"
            height="5.2"
            rx="1"
            fill="#AA151B"
          />
        </svg>
      );

    case "SE":
      return (
        <svg
          viewBox="0 0 24 24"
          shapeRendering="geometricPrecision"
          className="block size-full"
          aria-hidden="true"
        >
          <rect width="24" height="24" fill="#006AA7" />
          <rect x="7.5" y="0" width="3.8" height="24" fill="#FECC00" />
          <rect x="0" y="10.1" width="24" height="3.8" fill="#FECC00" />
        </svg>
      );

    case "NO":
      return (
        <svg
          viewBox="0 0 24 24"
          shapeRendering="geometricPrecision"
          className="block size-full"
          aria-hidden="true"
        >
          <rect width="24" height="24" fill="#BA0C2F" />
          <rect x="7" y="0" width="5.2" height="24" fill="#FFFFFF" />
          <rect x="0" y="9.4" width="24" height="5.2" fill="#FFFFFF" />
          <rect x="8.3" y="0" width="2.6" height="24" fill="#00205B" />
          <rect x="0" y="10.7" width="24" height="2.6" fill="#00205B" />
        </svg>
      );

    case "IS":
      return (
        <svg
          viewBox="0 0 24 24"
          shapeRendering="geometricPrecision"
          className="block size-full"
          aria-hidden="true"
        >
          <rect width="24" height="24" fill="#02529C" />
          <rect x="7" y="0" width="5.2" height="24" fill="#FFFFFF" />
          <rect x="0" y="9.4" width="24" height="5.2" fill="#FFFFFF" />
          <rect x="8.3" y="0" width="2.6" height="24" fill="#DC1E35" />
          <rect x="0" y="10.7" width="24" height="2.6" fill="#DC1E35" />
        </svg>
      );

    case "PL":
      return (
        <svg
          viewBox="0 0 24 24"
          shapeRendering="geometricPrecision"
          className="block size-full"
          aria-hidden="true"
        >
          <rect width="24" height="12" y="0" fill="#FFFFFF" />
          <rect width="24" height="12" y="12" fill="#DC143C" />
        </svg>
      );

    case "PT":
      return (
        <svg
          viewBox="0 0 24 24"
          shapeRendering="geometricPrecision"
          className="block size-full"
          aria-hidden="true"
        >
          <rect width="9.5" height="24" x="0" fill="#006600" />
          <rect width="14.5" height="24" x="9.5" fill="#FF0000" />
          <circle cx="9.5" cy="12" r="3.4" fill="#FFCC00" />
          <circle cx="9.5" cy="12" r="2.1" fill="#FF0000" />
        </svg>
      );

    case "CA":
      return (
        <svg
          viewBox="0 0 24 24"
          shapeRendering="geometricPrecision"
          className="block size-full"
          aria-hidden="true"
        >
          <rect width="6.2" height="24" x="0" fill="#D80621" />
          <rect width="11.6" height="24" x="6.2" fill="#FFFFFF" />
          <rect width="6.2" height="24" x="17.8" fill="#D80621" />
          <path
            d="M12 6.8L13.1 9.5L15.4 8.9L14.5 11.4L16.3 12.2L14.2 13.7L14.6 15.1L12.5 14.7V17.4H11.5V14.7L9.4 15.1L9.8 13.7L7.7 12.2L9.5 11.4L8.6 8.9L10.9 9.5Z"
            fill="#D80621"
          />
        </svg>
      );

    case "MX":
      return (
        <svg
          viewBox="0 0 24 24"
          shapeRendering="geometricPrecision"
          className="block size-full"
          aria-hidden="true"
        >
          <rect width="8" height="24" x="0" fill="#006847" />
          <rect width="8" height="24" x="8" fill="#FFFFFF" />
          <rect width="8" height="24" x="16" fill="#CE1126" />
          <circle cx="12" cy="12" r="2.1" fill="#8C5A2B" />
        </svg>
      );

    case "BR":
      return (
        <svg
          viewBox="0 0 24 24"
          shapeRendering="geometricPrecision"
          className="block size-full"
          aria-hidden="true"
        >
          <rect width="24" height="24" fill="#009C3B" />
          <polygon points="12,3.5 21.5,12 12,20.5 2.5,12" fill="#FFDF00" />
          <circle cx="12" cy="12" r="4.3" fill="#002776" />
          <path
            d="M8.1 11.2Q12 10.2 15.9 12.6"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.1"
          />
        </svg>
      );

    case "AR":
      return (
        <svg
          viewBox="0 0 24 24"
          shapeRendering="geometricPrecision"
          className="block size-full"
          aria-hidden="true"
        >
          <rect width="24" height="8" y="0" fill="#74ACDF" />
          <rect width="24" height="8" y="8" fill="#FFFFFF" />
          <rect width="24" height="8" y="16" fill="#74ACDF" />
          <circle cx="12" cy="12" r="2.2" fill="#F6B40E" />
        </svg>
      );

    case "CO":
      return (
        <svg
          viewBox="0 0 24 24"
          shapeRendering="geometricPrecision"
          className="block size-full"
          aria-hidden="true"
        >
          <rect width="24" height="12" y="0" fill="#FCD116" />
          <rect width="24" height="6" y="12" fill="#003893" />
          <rect width="24" height="6" y="18" fill="#CE1126" />
        </svg>
      );

    case "CL":
      return (
        <svg
          viewBox="0 0 24 24"
          shapeRendering="geometricPrecision"
          className="block size-full"
          aria-hidden="true"
        >
          <rect width="24" height="12" y="0" fill="#FFFFFF" />
          <rect width="24" height="12" y="12" fill="#D52B1E" />
          <rect width="12" height="12" fill="#0039A6" />
          <circle cx="6.2" cy="6.4" r="2" fill="#FFFFFF" />
        </svg>
      );

    case "AU":
    case "NZ":
      return (
        <svg
          viewBox="0 0 24 24"
          shapeRendering="geometricPrecision"
          className="block size-full"
          aria-hidden="true"
        >
          <rect width="24" height="24" fill="#00247D" />
          <path d="M0 0L12 12M12 0L0 12" stroke="#FFFFFF" strokeWidth="2.2" />
          <path d="M6 0V12M0 6H12" stroke="#FFFFFF" strokeWidth="3.2" />
          <path d="M6 0V12M0 6H12" stroke="#CF142B" strokeWidth="1.6" />
          <circle
            cx="17.5"
            cy="7"
            r="1.1"
            fill={code === "NZ" ? "#CF142B" : "#FFFFFF"}
          />
          <circle
            cx="19.5"
            cy="12"
            r="1.1"
            fill={code === "NZ" ? "#CF142B" : "#FFFFFF"}
          />
          <circle
            cx="15"
            cy="12.5"
            r="1"
            fill={code === "NZ" ? "#CF142B" : "#FFFFFF"}
          />
          <circle
            cx="17.2"
            cy="17.5"
            r="1.2"
            fill={code === "NZ" ? "#CF142B" : "#FFFFFF"}
          />
        </svg>
      );

    case "SG":
      return (
        <svg
          viewBox="0 0 24 24"
          shapeRendering="geometricPrecision"
          className="block size-full"
          aria-hidden="true"
        >
          <rect width="24" height="12" y="0" fill="#EF3340" />
          <rect width="24" height="12" y="12" fill="#FFFFFF" />
          <circle cx="8.2" cy="6.5" r="3.4" fill="#FFFFFF" />
          <circle cx="9.6" cy="6.5" r="2.9" fill="#EF3340" />
          <circle cx="11.5" cy="5.2" r="0.65" fill="#FFFFFF" />
          <circle cx="13.2" cy="6.5" r="0.65" fill="#FFFFFF" />
          <circle cx="11.5" cy="7.8" r="0.65" fill="#FFFFFF" />
        </svg>
      );

    case "KR":
      return (
        <svg
          viewBox="0 0 24 24"
          shapeRendering="geometricPrecision"
          className="block size-full"
          aria-hidden="true"
        >
          <rect width="24" height="24" fill="#FFFFFF" />
          <path
            d="M12 7A5 5 0 0 1 17 12A2.5 2.5 0 0 1 12 12A2.5 2.5 0 0 0 7 12A5 5 0 0 1 12 7Z"
            fill="#CD2E3A"
          />
          <path
            d="M12 17A5 5 0 0 1 7 12A2.5 2.5 0 0 1 12 12A2.5 2.5 0 0 0 17 12A5 5 0 0 1 12 17Z"
            fill="#0047A0"
          />
        </svg>
      );

    case "CN":
      return (
        <svg
          viewBox="0 0 24 24"
          shapeRendering="geometricPrecision"
          className="block size-full"
          aria-hidden="true"
        >
          <rect width="24" height="24" fill="#DE2910" />
          <circle cx="7.5" cy="7.8" r="2.6" fill="#FFDE00" />
          <circle cx="12.2" cy="5.5" r="0.85" fill="#FFDE00" />
          <circle cx="13.3" cy="8.2" r="0.85" fill="#FFDE00" />
          <circle cx="12" cy="10.8" r="0.85" fill="#FFDE00" />
        </svg>
      );

    case "HK":
      return (
        <svg
          viewBox="0 0 24 24"
          shapeRendering="geometricPrecision"
          className="block size-full"
          aria-hidden="true"
        >
          <rect width="24" height="24" fill="#DE2910" />
          <circle cx="12" cy="8.2" r="2.2" fill="#FFFFFF" />
          <circle cx="15.6" cy="10.8" r="2.2" fill="#FFFFFF" />
          <circle cx="14.2" cy="15" r="2.2" fill="#FFFFFF" />
          <circle cx="9.8" cy="15" r="2.2" fill="#FFFFFF" />
          <circle cx="8.4" cy="10.8" r="2.2" fill="#FFFFFF" />
        </svg>
      );

    case "TW":
      return (
        <svg
          viewBox="0 0 24 24"
          shapeRendering="geometricPrecision"
          className="block size-full"
          aria-hidden="true"
        >
          <rect width="24" height="24" fill="#FE0000" />
          <rect width="12.5" height="12.5" fill="#000095" />
          <circle cx="6.5" cy="6.5" r="2.8" fill="#FFFFFF" />
        </svg>
      );

    case "ID":
      return (
        <svg
          viewBox="0 0 24 24"
          shapeRendering="geometricPrecision"
          className="block size-full"
          aria-hidden="true"
        >
          <rect width="24" height="12" y="0" fill="#CE1126" />
          <rect width="24" height="12" y="12" fill="#FFFFFF" />
        </svg>
      );

    case "TH":
      return (
        <svg
          viewBox="0 0 24 24"
          shapeRendering="geometricPrecision"
          className="block size-full"
          aria-hidden="true"
        >
          <rect width="24" height="4" y="0" fill="#A51931" />
          <rect width="24" height="4" y="4" fill="#FFFFFF" />
          <rect width="24" height="8" y="8" fill="#2D2A4A" />
          <rect width="24" height="4" y="16" fill="#FFFFFF" />
          <rect width="24" height="4" y="20" fill="#A51931" />
        </svg>
      );

    case "VN":
      return (
        <svg
          viewBox="0 0 24 24"
          shapeRendering="geometricPrecision"
          className="block size-full"
          aria-hidden="true"
        >
          <rect width="24" height="24" fill="#DA251D" />
          <polygon
            points="12,5.6 13.7,10.4 18.8,10.5 14.7,13.6 16.2,18.4 12,15.5 7.8,18.4 9.3,13.6 5.2,10.5 10.3,10.4"
            fill="#FFFF00"
          />
        </svg>
      );

    case "PH":
      return (
        <svg
          viewBox="0 0 24 24"
          shapeRendering="geometricPrecision"
          className="block size-full"
          aria-hidden="true"
        >
          <rect width="24" height="12" y="0" fill="#0038A8" />
          <rect width="24" height="12" y="12" fill="#CE1126" />
          <polygon points="0,0 12.5,12 0,24" fill="#FFFFFF" />
          <circle cx="4.8" cy="12" r="2.2" fill="#FCD116" />
        </svg>
      );

    case "AE":
      return (
        <svg
          viewBox="0 0 24 24"
          shapeRendering="geometricPrecision"
          className="block size-full"
          aria-hidden="true"
        >
          <rect width="24" height="8" y="0" fill="#00732F" />
          <rect width="24" height="8" y="8" fill="#FFFFFF" />
          <rect width="24" height="8" y="16" fill="#18181B" />
          <rect width="7" height="24" x="0" fill="#FF0000" />
        </svg>
      );

    case "SA":
      return (
        <svg
          viewBox="0 0 24 24"
          shapeRendering="geometricPrecision"
          className="block size-full"
          aria-hidden="true"
        >
          <rect width="24" height="24" fill="#006C35" />
          <rect x="6" y="10" width="12" height="1.8" rx="0.9" fill="#FFFFFF" />
          <rect
            x="7.5"
            y="13.8"
            width="9"
            height="1.2"
            rx="0.6"
            fill="#FFFFFF"
          />
        </svg>
      );

    case "TR":
      return (
        <svg
          viewBox="0 0 24 24"
          shapeRendering="geometricPrecision"
          className="block size-full"
          aria-hidden="true"
        >
          <rect width="24" height="24" fill="#E30A17" />
          <circle cx="10.4" cy="12" r="4.5" fill="#FFFFFF" />
          <circle cx="11.8" cy="12" r="3.6" fill="#E30A17" />
          <circle cx="15.8" cy="12" r="1.4" fill="#FFFFFF" />
        </svg>
      );

    case "ZA":
      return (
        <svg
          viewBox="0 0 24 24"
          shapeRendering="geometricPrecision"
          className="block size-full"
          aria-hidden="true"
        >
          <rect width="24" height="12" y="0" fill="#E03C31" />
          <rect width="24" height="12" y="12" fill="#001489" />
          <path d="M0 0L11 12L0 24" fill="#18181B" />
          <path
            d="M0 2L10 12L0 22M10 12H24"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="5.2"
          />
          <path
            d="M0 2L10 12L0 22M10 12H24"
            fill="none"
            stroke="#007749"
            strokeWidth="3.2"
          />
        </svg>
      );

    case "NG":
      return (
        <svg
          viewBox="0 0 24 24"
          shapeRendering="geometricPrecision"
          className="block size-full"
          aria-hidden="true"
        >
          <rect width="8" height="24" x="0" fill="#008751" />
          <rect width="8" height="24" x="8" fill="#FFFFFF" />
          <rect width="8" height="24" x="16" fill="#008751" />
        </svg>
      );

    case "EG":
      return (
        <svg
          viewBox="0 0 24 24"
          shapeRendering="geometricPrecision"
          className="block size-full"
          aria-hidden="true"
        >
          <rect width="24" height="8" y="0" fill="#CE1126" />
          <rect width="24" height="8" y="8" fill="#FFFFFF" />
          <rect width="24" height="8" y="16" fill="#18181B" />
          <circle cx="12" cy="12" r="1.8" fill="#C09300" />
        </svg>
      );

    case "KE":
      return (
        <svg
          viewBox="0 0 24 24"
          shapeRendering="geometricPrecision"
          className="block size-full"
          aria-hidden="true"
        >
          <rect width="24" height="7.5" y="0" fill="#18181B" />
          <rect width="24" height="9" y="7.5" fill="#FFFFFF" />
          <rect width="24" height="6.6" y="8.7" fill="#BB0000" />
          <rect width="24" height="7.5" y="16.5" fill="#006600" />
        </svg>
      );

    default:
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          shapeRendering="geometricPrecision"
          className="block size-full bg-zinc-100 text-zinc-500"
          aria-hidden="true"
        >
          <circle
            cx="12"
            cy="12"
            r="6.5"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <ellipse
            cx="12"
            cy="12"
            rx="3.2"
            ry="6.5"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <line
            x1="5.8"
            y1="12"
            x2="18.2"
            y2="12"
            stroke="currentColor"
            strokeWidth="1.4"
          />
        </svg>
      );
  }
}
