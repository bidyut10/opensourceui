"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

export type DitherMode = "luminance" | "color" | "halftone";
export type DitherReveal = "resolve" | "print" | "none";
export type DitherHover = "focus" | "loupe" | "none";

export interface DitherImageBackgroundProps {
  /** Image or looping video path/URL — swapping `src` triggers a Bayer dither-dissolve transition */
  src: string;
  /** Accessible description if the visual conveys content (omit for decorative backgrounds) */
  alt?: string;
  /** Auto-detects video extensions (.mp4, .webm, .mov, .ogg) or force "image" / "video" */
  mediaType?: "auto" | "image" | "video";
  /**
   * "luminance" = dithers light/shadow while keeping smooth original hue & saturation (cleanest for photos)
   * "color"     = quantized full-RGB Bayer editorial print
   * "halftone"  = anti-aliased luminance-scaled color halftone dots
   */
  mode?: DitherMode;
  /** Entrance animation on viewport entry: coarse-to-crisp "resolve", top-down ink "print", or "none" */
  reveal?: DitherReveal;
  /** Hover behavior: whole-frame lens "focus", spring cursor "loupe", or "none" */
  hover?: DitherHover;
  /** Base CSS pixel size of each dither cell (supports fractional values smoothly on GPU) */
  pixelSize?: number;
  /** Tonal steps per channel (4–5 = rich editorial print, 6–7 = fine gallery stipple) */
  colorLevels?: number;
  /** Dither intensity (0.6 = subtle texture, 1 = crisp standard, 1.35 = expressive) */
  ditherStrength?: number;
  /** Pre-dither contrast multiplier */
  contrast?: number;
  /** Pre-dither brightness offset (-0.35 to 0.35) */
  brightness?: number;
  /** Pre-dither color saturation multiplier */
  saturation?: number;
  /** Overall opacity of the dithered canvas (0..1) */
  opacity?: number;
  /** Focal point matching CSS object-position ("center", "top", "50% 25%", etc.) */
  objectPosition?: string;
  /** Softens center contrast behind hero headlines */
  clearCenter?: boolean;
  /** Feathers top and bottom edges into the surrounding surface */
  fadeEdges?: boolean;
  /** Surface tone used only when `clearCenter` or `fadeEdges` is enabled */
  surfaceTheme?: "light" | "dark";
  /** Optional foreground content layered above the dithered backdrop */
  children?: ReactNode;
  /** Sizing, border-radius, and layout classes for the wrapper container */
  className?: string;
}

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

const BAYER_8X8_BYTES = new Uint8Array(
  [
    0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36,
    14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41,
    51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55,
    23, 61, 29, 53, 21,
  ].map((v) => Math.round(((v + 0.5) / 64) * 255)),
);

const VERTEX_SHADER = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
    v_uv = vec2(a_pos.x * 0.5 + 0.5, 0.5 - a_pos.y * 0.5);
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;

  varying vec2 v_uv;

  uniform sampler2D u_texCurr;
  uniform sampler2D u_texPrev;
  uniform sampler2D u_bayer;

  uniform vec2 u_resolution;
  uniform vec2 u_objPos;
  uniform float u_currAspect;
  uniform float u_prevAspect;
  uniform float u_hasPrev;
  uniform float u_dissolve;

  uniform int u_mode;           // 0 = luminance, 1 = color, 2 = halftone
  uniform int u_hoverMode;      // 0 = none, 1 = focus, 2 = loupe
  uniform int u_revealMode;     // 0 = none, 1 = resolve, 2 = print

  uniform float u_pixelSize;
  uniform float u_colorLevels;
  uniform float u_strength;
  uniform float u_contrast;
  uniform float u_brightness;
  uniform float u_saturation;
  uniform float u_opacity;

  uniform float u_revealProgress;
  uniform float u_hoverAmount;
  uniform vec2 u_pointer;       // CSS pixels from top-left
  uniform float u_loupeRadius;

  vec2 coverUv(vec2 uv, float imgAspect, float boxAspect, vec2 objPos) {
    vec2 scale = vec2(1.0);
    if (imgAspect > boxAspect) {
      scale.x = boxAspect / max(imgAspect, 0.0001);
    } else {
      scale.y = imgAspect / max(boxAspect, 0.0001);
    }
    return clamp(uv * scale + (1.0 - scale) * objPos, 0.0, 1.0);
  }

  vec3 gradeColor(vec3 c) {
    float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
    c = mix(vec3(luma), c, u_saturation);
    c = (c - 0.5) * u_contrast + 0.5 + u_brightness;
    return clamp(c, 0.0, 1.0);
  }

  void main() {
    float boxAspect = u_resolution.x / max(u_resolution.y, 1.0);
    vec2 screenPos = v_uv * u_resolution;

    // Localized cursor optical falloff for loupe mode (0 outside, 1 at center)
    float loupeMask = 0.0;
    if (u_hoverMode == 2 && u_hoverAmount > 0.001) {
      float d = length(screenPos - u_pointer);
      loupeMask = (1.0 - smoothstep(u_loupeRadius * 0.18, u_loupeRadius, d)) * u_hoverAmount;
    }

    // Smooth whole-card optical focus factor (0 resting, 1 hovered)
    float focusMask = (u_hoverMode == 1) ? u_hoverAmount : 0.0;

    // Continuous GPU pixel size: coarse-to-crisp on "resolve" reveal, tightens cleanly on hover
    float revealCoarse = (u_revealMode == 1) ? (1.0 - u_revealProgress) : 0.0;
    float baseCell = u_pixelSize * (1.0 + revealCoarse * 3.8);
    float focusTargetCell = max(1.0, u_pixelSize * 0.45);
    float effCell = mix(baseCell, focusTargetCell, clamp(focusMask * 0.85 + loupeMask, 0.0, 1.0));

    // Quantized cell coordinates & exact 8x8 Bayer threshold lookup
    vec2 cellIndex = floor(screenPos / max(effCell, 1.0));
    vec2 cellCenterUv = (cellIndex + 0.5) * max(effCell, 1.0) / u_resolution;
    float bayerVal = texture2D(u_bayer, (cellIndex + 0.5) / 8.0).r;
    float bayerCentered = bayerVal - 0.5;

    // Sample current & previous textures with exact object-cover alignment
    vec2 currCover = coverUv(cellCenterUv, u_currAspect, boxAspect, u_objPos);
    vec3 currCol = gradeColor(texture2D(u_texCurr, currCover).rgb);

    vec3 sampledCol = currCol;
    vec3 crispCol = gradeColor(
      texture2D(u_texCurr, coverUv(v_uv, u_currAspect, boxAspect, u_objPos)).rgb
    );

    // Seamless Bayer stipple-dissolve when src changes
    if (u_hasPrev > 0.5 && u_dissolve < 0.999) {
      vec2 prevCover = coverUv(cellCenterUv, u_prevAspect, boxAspect, u_objPos);
      vec3 prevCol = gradeColor(texture2D(u_texPrev, prevCover).rgb);
      vec3 prevCrisp = gradeColor(
        texture2D(u_texPrev, coverUv(v_uv, u_prevAspect, boxAspect, u_objPos)).rgb
      );

      float wipeThreshold = clamp(bayerVal * 0.84 + v_uv.y * 0.16, 0.001, 0.999);
      float pickCurr = step(wipeThreshold, u_dissolve);
      sampledCol = mix(prevCol, currCol, pickCurr);
      crispCol = mix(prevCrisp, crispCol, pickCurr);
    }

    float localStrength = u_strength * mix(1.0, 0.22, focusMask) * (1.0 - loupeMask * 0.92);
    float steps = max(1.0, u_colorLevels - 1.0);
    vec3 outCol = sampledCol;

    if (u_mode == 0) {
      // Luminance-only Bayer dithering: crisp stippled light/shadow with pure, noise-free original color
      float luma = dot(sampledCol, vec3(0.2126, 0.7152, 0.0722));
      float qLuma = floor(clamp(luma * steps + bayerCentered * localStrength, 0.0, steps) + 0.5) / steps;

      if (luma < 0.002) {
        outCol = vec3(qLuma);
      } else if (qLuma <= luma) {
        outCol = sampledCol * (qLuma / luma);
      } else {
        float lift = (qLuma - luma) / max(1.0 - luma, 0.002);
        vec3 boosted = min(sampledCol * (qLuma / luma), vec3(1.0));
        vec3 tinted = mix(sampledCol, vec3(1.0), lift);
        outCol = mix(boosted, tinted, 0.45);
      }
      // Smoothly blend toward full crisp photo detail inside the hover loupe / focus state
      outCol = mix(outCol, crispCol, clamp(loupeMask * 0.92 + focusMask * 0.35, 0.0, 1.0));
    } else if (u_mode == 1) {
      // Full-RGB quantized Bayer editorial print
      vec3 q = floor(clamp(sampledCol * steps + bayerCentered * localStrength, 0.0, steps) + 0.5) / steps;
      outCol = mix(q, crispCol, clamp(loupeMask * 0.92 + focusMask * 0.35, 0.0, 1.0));
    } else {
      // Anti-aliased color halftone circles preserving original hues
      float luma = dot(sampledCol, vec3(0.2126, 0.7152, 0.0722));
      vec2 cellLocal = fract(screenPos / max(effCell, 1.0)) - 0.5;
      float dist = length(cellLocal);
      float dotRadius = mix(0.14, 0.64, sqrt(clamp(luma, 0.0, 1.0)));
      float aa = max(0.055, 0.85 / max(effCell, 1.0));
      float dotMask = 1.0 - smoothstep(dotRadius - aa, dotRadius + aa, dist);

      vec3 groundCol = sampledCol * 0.24;
      vec3 dotCol = mix(sampledCol, min(sampledCol * 1.16 + 0.04, vec3(1.0)), 0.52);
      vec3 halftoneCol = mix(groundCol, dotCol, dotMask);
      outCol = mix(crispCol, halftoneCol, clamp(localStrength, 0.0, 1.0));
    }

    // Entrance alpha: top-down Bayer print sweep ("print") or gentle exposure lift ("resolve")
    float alpha = u_opacity;
    if (u_revealMode == 2 && u_revealProgress < 0.999) {
      float printThreshold = clamp(v_uv.y * 0.72 + bayerVal * 0.28, 0.0, 1.0);
      float printed = smoothstep(printThreshold - 0.05, printThreshold + 0.02, u_revealProgress * 1.06);
      alpha *= printed;
    } else if (u_revealMode == 1 && u_revealProgress < 0.999) {
      alpha *= smoothstep(0.0, 0.28, u_revealProgress);
    }

    gl_FragColor = vec4(outCol, alpha);
  }
`;

const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v));

function isVideoSource(
  src: string,
  mediaType: "auto" | "image" | "video",
): boolean {
  if (mediaType === "video") return true;
  if (mediaType === "image") return false;
  return /\.(mp4|webm|mov|m4v|ogg)(\?|#|$)/i.test(src);
}

function parseObjectPosition(pos: string): readonly [number, number] {
  const mapToken = (token: string, fallback: number): number => {
    if (token === "left" || token === "top") return 0;
    if (token === "center") return 0.5;
    if (token === "right" || token === "bottom") return 1;
    if (token.endsWith("%")) {
      const parsed = Number.parseFloat(token);
      if (!Number.isNaN(parsed)) return clamp(parsed / 100, 0, 1);
    }
    return fallback;
  };

  const parts = pos.trim().toLowerCase().split(/\s+/);
  if (parts.length === 1) {
    const p = parts[0];
    if (p === "top" || p === "bottom") return [0.5, mapToken(p, 0.5)];
    return [mapToken(p, 0.5), 0.5];
  }
  return [mapToken(parts[0], 0.5), mapToken(parts[1], 0.5)];
}

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createLinearTexture(gl: WebGLRenderingContext): WebGLTexture | null {
  const tex = gl.createTexture();
  if (!tex) return null;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  // Seed 1×1 transparent pixel so sampler is always valid before media decodes
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    1,
    1,
    0,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    new Uint8Array([0, 0, 0, 0]),
  );
  return tex;
}

function createBayerTexture(gl: WebGLRenderingContext): WebGLTexture | null {
  const tex = gl.createTexture();
  if (!tex) return null;
  const rgba = new Uint8Array(64 * 4);
  for (let i = 0; i < 64; i++) {
    const v = BAYER_8X8_BYTES[i];
    rgba[i * 4] = v;
    rgba[i * 4 + 1] = v;
    rgba[i * 4 + 2] = v;
    rgba[i * 4 + 3] = 255;
  }
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    8,
    8,
    0,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    rgba,
  );
  return tex;
}

interface LiveConfig {
  mode: DitherMode;
  reveal: DitherReveal;
  hover: DitherHover;
  pixelSize: number;
  colorLevels: number;
  ditherStrength: number;
  contrast: number;
  brightness: number;
  saturation: number;
  opacity: number;
  objPos: readonly [number, number];
  reducedMotion: boolean;
}

export function DitherImageBackground({
  src,
  alt = "",
  mediaType = "auto",
  mode = "luminance",
  reveal = "resolve",
  hover = "focus",
  pixelSize = 3,
  colorLevels = 5,
  ditherStrength = 1,
  contrast = 1.06,
  brightness = 0,
  saturation = 1.1,
  opacity = 1,
  objectPosition = "center",
  clearCenter = false,
  fadeEdges = false,
  surfaceTheme = "light",
  children,
  className = "",
}: DitherImageBackgroundProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [isReady, setIsReady] = useState(false);
  const [fallbackActive, setFallbackActive] = useState(false);

  const configRef = useRef<LiveConfig>({
    mode,
    reveal,
    hover,
    pixelSize,
    colorLevels,
    ditherStrength,
    contrast,
    brightness,
    saturation,
    opacity,
    objPos: parseObjectPosition(objectPosition),
    reducedMotion: prefersReducedMotion,
  });

  // Internal controller exposed across effects without tearing down the WebGL context
  const engineRef = useRef<{
    loadSource: (
      nextSrc: string,
      nextMediaType: "auto" | "image" | "video",
    ) => void;
    requestRender: () => void;
  } | null>(null);

  // Keep live shader props in sync without recreating WebGL context
  useEffect(() => {
    configRef.current = {
      mode,
      reveal,
      hover,
      pixelSize,
      colorLevels,
      ditherStrength,
      contrast,
      brightness,
      saturation,
      opacity,
      objPos: parseObjectPosition(objectPosition),
      reducedMotion: prefersReducedMotion,
    };
    engineRef.current?.requestRender();
  }, [
    brightness,
    colorLevels,
    contrast,
    ditherStrength,
    hover,
    mode,
    objectPosition,
    opacity,
    pixelSize,
    prefersReducedMotion,
    reveal,
    saturation,
  ]);

  // Initialize WebGL pipeline once for the component's lifetime
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const gl =
      (canvas.getContext("webgl2", {
        alpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        premultipliedAlpha: false,
        powerPreference: "high-performance",
      }) as WebGLRenderingContext | null) ??
      (canvas.getContext("webgl", {
        alpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        premultipliedAlpha: false,
        powerPreference: "high-performance",
      }) as WebGLRenderingContext | null);

    if (!gl) {
      setFallbackActive(true);
      setIsReady(true);
      return;
    }

    const vert = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const frag = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    const program = gl.createProgram();

    if (!vert || !frag || !program) {
      setFallbackActive(true);
      setIsReady(true);
      return;
    }

    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vert);
      gl.deleteShader(frag);
      setFallbackActive(true);
      setIsReady(true);
      return;
    }

    gl.useProgram(program);

    // Full-screen quad
    const quadBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );

    const posLoc = gl.getAttribLocation(program, "a_pos");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    let texCurr = createLinearTexture(gl);
    let texPrev = createLinearTexture(gl);
    const texBayer = createBayerTexture(gl);

    if (!texCurr || !texPrev || !texBayer) {
      setFallbackActive(true);
      setIsReady(true);
      return;
    }

    const uniforms = {
      texCurr: gl.getUniformLocation(program, "u_texCurr"),
      texPrev: gl.getUniformLocation(program, "u_texPrev"),
      bayer: gl.getUniformLocation(program, "u_bayer"),
      resolution: gl.getUniformLocation(program, "u_resolution"),
      objPos: gl.getUniformLocation(program, "u_objPos"),
      currAspect: gl.getUniformLocation(program, "u_currAspect"),
      prevAspect: gl.getUniformLocation(program, "u_prevAspect"),
      hasPrev: gl.getUniformLocation(program, "u_hasPrev"),
      dissolve: gl.getUniformLocation(program, "u_dissolve"),
      mode: gl.getUniformLocation(program, "u_mode"),
      hoverMode: gl.getUniformLocation(program, "u_hoverMode"),
      revealMode: gl.getUniformLocation(program, "u_revealMode"),
      pixelSize: gl.getUniformLocation(program, "u_pixelSize"),
      colorLevels: gl.getUniformLocation(program, "u_colorLevels"),
      strength: gl.getUniformLocation(program, "u_strength"),
      contrast: gl.getUniformLocation(program, "u_contrast"),
      brightness: gl.getUniformLocation(program, "u_brightness"),
      saturation: gl.getUniformLocation(program, "u_saturation"),
      opacity: gl.getUniformLocation(program, "u_opacity"),
      revealProgress: gl.getUniformLocation(program, "u_revealProgress"),
      hoverAmount: gl.getUniformLocation(program, "u_hoverAmount"),
      pointer: gl.getUniformLocation(program, "u_pointer"),
      loupeRadius: gl.getUniformLocation(program, "u_loupeRadius"),
    };

    gl.uniform1i(uniforms.texCurr, 0);
    gl.uniform1i(uniforms.texPrev, 1);
    gl.uniform1i(uniforms.bayer, 2);

    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, texBayer);

    let disposed = false;
    let width = 1;
    let height = 1;
    let hasCurrMedia = false;
    let hasPrevMedia = false;
    let currAspect = 1;
    let prevAspect = 1;

    let activeVideo: HTMLVideoElement | null = null;
    let retiringVideo: HTMLVideoElement | null = null;
    let loadToken = 0;

    // Animation state driven purely on GPU uniforms
    let hasEnteredView = false;
    let revealProgress = 0;
    let dissolveProgress = 1;

    const pointer = {
      x: -9999,
      y: -9999,
      targetX: -9999,
      targetY: -9999,
      hoverAmount: 0,
      targetHover: 0,
    };

    let rafId = 0;
    let isVisible = !document.hidden;
    let isInViewport = true;
    let lastTime = performance.now();

    const cleanupVideo = (vid: HTMLVideoElement | null) => {
      if (!vid) return;
      vid.pause();
      vid.removeAttribute("src");
      vid.load();
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const renderOnce = () => {
      if (disposed || !hasCurrMedia) return;

      // Stream live video frame straight into texture unit 0
      if (activeVideo && activeVideo.readyState >= 2) {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, texCurr);
        try {
          gl.texImage2D(
            gl.TEXTURE_2D,
            0,
            gl.RGBA,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            activeVideo,
          );
        } catch {
          setFallbackActive(true);
          return;
        }
      }

      const cfg = configRef.current;
      const modeInt =
        cfg.mode === "luminance" ? 0 : cfg.mode === "color" ? 1 : 2;
      const hoverInt =
        cfg.reducedMotion || cfg.hover === "none"
          ? 0
          : cfg.hover === "focus"
            ? 1
            : 2;
      const revealInt =
        cfg.reducedMotion || cfg.reveal === "none"
          ? 0
          : cfg.reveal === "resolve"
            ? 1
            : 2;

      const easedReveal =
        revealInt === 0 ? 1 : 1 - Math.pow(1 - clamp(revealProgress, 0, 1), 3);
      const easedDissolve =
        cfg.reducedMotion || !hasPrevMedia ? 1 : clamp(dissolveProgress, 0, 1);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texCurr);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, texPrev);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, texBayer);

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.uniform2f(uniforms.resolution, width, height);
      gl.uniform2f(uniforms.objPos, cfg.objPos[0], cfg.objPos[1]);
      gl.uniform1f(uniforms.currAspect, currAspect);
      gl.uniform1f(uniforms.prevAspect, prevAspect);
      gl.uniform1f(uniforms.hasPrev, hasPrevMedia ? 1 : 0);
      gl.uniform1f(uniforms.dissolve, easedDissolve);

      gl.uniform1i(uniforms.mode, modeInt);
      gl.uniform1i(uniforms.hoverMode, hoverInt);
      gl.uniform1i(uniforms.revealMode, revealInt);

      gl.uniform1f(uniforms.pixelSize, clamp(cfg.pixelSize, 1, 16));
      gl.uniform1f(uniforms.colorLevels, clamp(cfg.colorLevels, 2, 16));
      gl.uniform1f(uniforms.strength, clamp(cfg.ditherStrength, 0, 2));
      gl.uniform1f(uniforms.contrast, cfg.contrast);
      gl.uniform1f(uniforms.brightness, cfg.brightness);
      gl.uniform1f(uniforms.saturation, cfg.saturation);
      gl.uniform1f(uniforms.opacity, clamp(cfg.opacity, 0, 1));

      gl.uniform1f(uniforms.revealProgress, easedReveal);
      gl.uniform1f(uniforms.hoverAmount, clamp(pointer.hoverAmount, 0, 1));
      gl.uniform2f(uniforms.pointer, pointer.x, pointer.y);
      gl.uniform1f(
        uniforms.loupeRadius,
        clamp(Math.min(width, height) * 0.28, 110, 210),
      );

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    const tick = (now: number) => {
      if (disposed || !isVisible || !isInViewport) {
        rafId = 0;
        return;
      }

      const dt = clamp((now - lastTime) / 1000, 0.001, 0.045);
      lastTime = now;

      const cfg = configRef.current;
      let needsNextFrame = false;

      // 1. Entrance reveal progression
      if (hasCurrMedia) {
        if (cfg.reducedMotion || cfg.reveal === "none") {
          revealProgress = 1;
        } else if (hasEnteredView && revealProgress < 1) {
          const duration = cfg.reveal === "print" ? 0.95 : 0.85;
          revealProgress = Math.min(1, revealProgress + dt / duration);
          if (revealProgress < 1) needsNextFrame = true;
        }
      }

      // 2. Seamless Bayer dither-dissolve progression when src swaps
      if (hasPrevMedia && dissolveProgress < 1) {
        if (cfg.reducedMotion) {
          dissolveProgress = 1;
        } else {
          dissolveProgress = Math.min(1, dissolveProgress + dt / 0.62);
          if (dissolveProgress < 1) needsNextFrame = true;
        }
        if (dissolveProgress >= 1) {
          hasPrevMedia = false;
          cleanupVideo(retiringVideo);
          retiringVideo = null;
        }
      }

      // 3. Smooth damped hover & optical loupe tracking
      if (!cfg.reducedMotion && cfg.hover !== "none") {
        const hoverDiff = pointer.targetHover - pointer.hoverAmount;
        if (Math.abs(hoverDiff) > 0.002) {
          const rate = hoverDiff > 0 ? 7.5 : 5.2;
          pointer.hoverAmount += hoverDiff * Math.min(1, dt * rate);
          needsNextFrame = true;
        } else {
          pointer.hoverAmount = pointer.targetHover;
        }

        if (cfg.hover === "loupe") {
          const dx = pointer.targetX - pointer.x;
          const dy = pointer.targetY - pointer.y;
          if (Math.hypot(dx, dy) > 0.35) {
            const follow = 1 - Math.exp(-12 * dt);
            pointer.x += dx * follow;
            pointer.y += dy * follow;
            needsNextFrame = true;
          }
        }
      } else {
        pointer.hoverAmount = 0;
      }

      // 4. Continuous updates while video is playing
      if (activeVideo && !activeVideo.paused && !activeVideo.ended) {
        needsNextFrame = true;
      }

      renderOnce();

      if (needsNextFrame) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const wakeLoop = () => {
      if (disposed || !isVisible || !isInViewport || !hasCurrMedia) return;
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

    const commitUploadedSource = (
      source: HTMLImageElement | HTMLVideoElement,
      aspect: number,
      isVid: boolean,
    ) => {
      if (disposed) return;

      // Rotate current texture into prev slot so we can dither-dissolve seamlessly
      if (hasCurrMedia) {
        const tmp = texPrev;
        texPrev = texCurr;
        texCurr = tmp;
        prevAspect = currAspect;
        hasPrevMedia = true;
        dissolveProgress = configRef.current.reducedMotion ? 1 : 0;

        cleanupVideo(retiringVideo);
        retiringVideo = activeVideo;
        activeVideo = null;
      }

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texCurr);

      try {
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          source,
        );
      } catch {
        setFallbackActive(true);
        setIsReady(true);
        return;
      }

      currAspect = aspect;
      hasCurrMedia = true;
      if (isVid) {
        activeVideo = source as HTMLVideoElement;
      } else {
        activeVideo = null;
      }

      setFallbackActive(false);
      setIsReady(true);
      resize();
      wakeLoop();
    };

    const loadSource = (
      nextSrc: string,
      nextMediaType: "auto" | "image" | "video",
    ) => {
      if (!nextSrc || disposed) return;
      const myToken = ++loadToken;
      const asVideo = isVideoSource(nextSrc, nextMediaType);

      if (asVideo) {
        const vid = document.createElement("video");
        vid.crossOrigin = "anonymous";
        vid.muted = true;
        vid.loop = true;
        vid.playsInline = true;
        vid.preload = "auto";
        vid.src = nextSrc;

        const onLoadedData = () => {
          if (disposed || myToken !== loadToken) {
            cleanupVideo(vid);
            return;
          }
          const aspect =
            vid.videoWidth && vid.videoHeight
              ? vid.videoWidth / vid.videoHeight
              : 16 / 9;
          vid.play().catch(() => {});
          commitUploadedSource(vid, aspect, true);
        };

        const onError = () => {
          if (disposed || myToken !== loadToken) return;
          cleanupVideo(vid);
          setFallbackActive(true);
          setIsReady(true);
        };

        vid.addEventListener("loadeddata", onLoadedData, { once: true });
        vid.addEventListener("error", onError, { once: true });
        vid.load();
      } else {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.decoding = "async";
        img.onload = () => {
          if (disposed || myToken !== loadToken) return;
          const aspect =
            img.naturalWidth && img.naturalHeight
              ? img.naturalWidth / img.naturalHeight
              : 1;
          commitUploadedSource(img, aspect, false);
        };
        img.onerror = () => {
          if (disposed || myToken !== loadToken) return;
          setFallbackActive(true);
          setIsReady(true);
        };
        img.src = nextSrc;
      }
    };

    engineRef.current = {
      loadSource,
      requestRender: wakeLoop,
    };

    const onPointerMove = (e: globalThis.PointerEvent) => {
      const cfg = configRef.current;
      if (cfg.reducedMotion || cfg.hover === "none") return;

      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const inside = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height;

      if (!inside) {
        if (pointer.targetHover !== 0) {
          pointer.targetHover = 0;
          wakeLoop();
        }
        return;
      }

      if (pointer.hoverAmount < 0.02) {
        pointer.x = x;
        pointer.y = y;
      }
      pointer.targetX = x;
      pointer.targetY = y;
      pointer.targetHover = 1;
      wakeLoop();
    };

    const onPointerLeave = () => {
      if (pointer.targetHover !== 0) {
        pointer.targetHover = 0;
        wakeLoop();
      }
    };

    const onVisibilityChange = () => {
      isVisible = !document.hidden;
      if (isVisible) {
        if (activeVideo && isInViewport) activeVideo.play().catch(() => {});
        wakeLoop();
      } else {
        if (activeVideo) activeVideo.pause();
        stopLoop();
      }
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      stopLoop();
      setFallbackActive(true);
    };

    resize();

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            resize();
            wakeLoop();
          })
        : null;
    resizeObserver?.observe(container);

    const intersectionObserver =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              const intersecting = entry?.isIntersecting ?? true;
              isInViewport = intersecting;
              if (intersecting) {
                hasEnteredView = true;
                if (activeVideo && isVisible)
                  activeVideo.play().catch(() => {});
                wakeLoop();
              } else {
                if (activeVideo) activeVideo.pause();
                stopLoop();
              }
            },
            { threshold: 0.05 },
          )
        : null;
    intersectionObserver?.observe(container);
    if (!intersectionObserver) hasEnteredView = true;

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    container.addEventListener("pointerleave", onPointerLeave);
    canvas.addEventListener("webglcontextlost", onContextLost);

    return () => {
      disposed = true;
      engineRef.current = null;
      stopLoop();
      cleanupVideo(activeVideo);
      cleanupVideo(retiringVideo);
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      gl.deleteTexture(texCurr);
      gl.deleteTexture(texPrev);
      gl.deleteTexture(texBayer);
      gl.deleteBuffer(quadBuffer);
      gl.deleteProgram(program);
      gl.deleteShader(vert);
      gl.deleteShader(frag);
    };
  }, []);

  // Load or Bayer-dissolve whenever `src` or `mediaType` changes
  useEffect(() => {
    engineRef.current?.loadSource(src, mediaType);
  }, [mediaType, src]);

  const isVidFallback = isVideoSource(src, mediaType);

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden ${className}`.trim()}
    >
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
        animate={{ opacity: isReady ? 1 : 0 }}
        transition={{
          duration: prefersReducedMotion ? 0.12 : 0.35,
          ease: EASE_OUT_EXPO,
        }}
        className="pointer-events-none absolute inset-0 select-none"
      >
        {!fallbackActive ? (
          <canvas
            ref={canvasRef}
            role={alt ? "img" : undefined}
            aria-label={alt || undefined}
            aria-hidden={alt ? undefined : true}
            className="block h-full w-full"
          />
        ) : (
          /* Graceful fallback if WebGL is unavailable or external host blocks CORS */
          <div className="relative h-full w-full">
            {isVidFallback ? (
              <video
                src={src}
                muted
                loop
                playsInline
                autoPlay
                style={{ objectPosition, opacity }}
                className="h-full w-full object-cover"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={src}
                alt={alt}
                draggable={false}
                style={{ objectPosition, opacity }}
                className="h-full w-full object-cover"
              />
            )}
            <div
              aria-hidden="true"
              style={{
                backgroundImage:
                  "radial-gradient(rgba(0,0,0,0.22) 0.8px, transparent 0.8px)",
                backgroundSize: `${Math.max(3, pixelSize * 1.4)}px ${Math.max(3, pixelSize * 1.4)}px`,
              }}
              className="absolute inset-0"
            />
          </div>
        )}
      </motion.div>

      {/* Optional central scrim for effortless hero headline legibility */}
      {clearCenter ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              surfaceTheme === "dark"
                ? "radial-gradient(ellipse 56% 48% at 50% 48%, rgba(9,9,11,0.82) 0%, rgba(9,9,11,0.4) 56%, rgba(9,9,11,0) 100%)"
                : "radial-gradient(ellipse 56% 48% at 50% 48%, rgba(255,255,255,0.84) 0%, rgba(255,255,255,0.42) 56%, rgba(255,255,255,0) 100%)",
          }}
        />
      ) : null}

      {/* Optional top/bottom feathered edges for seamless section transitions */}
      {fadeEdges ? (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 ${
            surfaceTheme === "dark"
              ? "bg-linear-to-b from-[#09090B] via-transparent to-[#09090B]"
              : "bg-linear-to-b from-white via-transparent to-white"
          }`}
        />
      ) : null}

      {children ? (
        <div className="relative z-10 h-full w-full">{children}</div>
      ) : null}
    </div>
  );
}
