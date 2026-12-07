export interface FramePathOptions {
  basePath?: string;
  prefix?: string;
  extension?: string;
  padLength?: number;
}

export interface PreloadQueueOptions {
  currentFrame: number;
  totalFrames: number;
  direction: 1 | -1;
  aheadCount?: number;
  behindCount?: number;
  anchorStride?: number;
  loadedFrames: ReadonlySet<number>;
  failedFrames: ReadonlySet<number>;
  inFlightFrames: ReadonlySet<number>;
}

export interface EvictionOptions {
  cachedFrames: ReadonlyArray<{frame: number; lastUsedAt: number}>;
  maxCachedFrames: number;
  currentFrame: number;
  protectedRadius: number;
  anchorFrames: ReadonlySet<number>;
}

export type CanvasFitMode = 'cover' | 'contain' | 'adaptive';

export interface DrawRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export const DEFAULT_TOTAL_FRAMES = 439;
export const DEFAULT_BASE_PATH = '/sequence';

export function clamp(value: number, min: number, max: number): number {
  if (Number.isNaN(value)) return min;
  return Math.min(max, Math.max(min, value));
}

/**
 * Formats a 1-based frame index into the expected WebP path.
 * Default: "/sequence/frame_0001.webp" .. "/sequence/frame_0439.webp"
 */
export function formatFramePath(
  frameIndex: number,
  totalFrames: number = DEFAULT_TOTAL_FRAMES,
  options: FramePathOptions = {},
): string {
  const {
    basePath = DEFAULT_BASE_PATH,
    prefix = 'frame_',
    extension = 'webp',
    padLength = 4,
  } = options;

  const clampedFrame = Math.round(clamp(frameIndex, 1, Math.max(1, totalFrames)));
  const cleanBase = basePath.replace(/\/+$/, '');
  const padded = String(clampedFrame).padStart(padLength, '0');
  return `${cleanBase}/${prefix}${padded}.${extension}`;
}

/**
 * Computes normalized scroll progress [0, 1] for a pinned sticky runway container.
 * containerTop is `rect.top` relative to the viewport.
 * containerHeight is `rect.height` of the runway wrapper.
 * viewportHeight is `window.innerHeight`.
 */
export function calculateScrollProgress(
  containerTop: number,
  containerHeight: number,
  viewportHeight: number,
): number {
  const scrollableDistance = containerHeight - viewportHeight;
  if (scrollableDistance <= 0) {
    return 0;
  }
  const scrolled = -containerTop;
  return clamp(scrolled / scrollableDistance, 0, 1);
}

/**
 * Deterministic mapping from normalized progress [0, 1] to 1-based frame index [1, totalFrames].
 */
export function progressToFrameIndex(
  progress: number,
  totalFrames: number = DEFAULT_TOTAL_FRAMES,
): number {
  const safeTotal = Math.max(1, Math.floor(totalFrames));
  const clamped = clamp(progress, 0, 1);
  return Math.round(clamped * (safeTotal - 1)) + 1;
}

/**
 * Computes evenly spaced keyframe anchors across the sequence so rapid scrubbing
 * always has a crisp fallback frame available nearby.
 */
export function computeAnchorFrames(
  totalFrames: number = DEFAULT_TOTAL_FRAMES,
  stride: number = 28,
): Set<number> {
  const anchors = new Set<number>();
  if (totalFrames <= 0) return anchors;
  const safeStride = Math.max(1, Math.floor(stride));

  anchors.add(1);
  for (let frame = 1 + safeStride; frame < totalFrames; frame += safeStride) {
    anchors.add(frame);
  }
  anchors.add(totalFrames);
  return anchors;
}

/**
 * Builds a prioritized, bounded preload list around the active frame.
 * Never queues all 439 frames at once; prioritizes the active frame first,
 * then directional neighbors in both directions, then coarse keyframe anchors.
 */
export function buildPreloadQueue(options: PreloadQueueOptions): number[] {
  const {
    currentFrame,
    totalFrames,
    direction,
    aheadCount = 18,
    behindCount = 10,
    anchorStride = 36,
    loadedFrames,
    failedFrames,
    inFlightFrames,
  } = options;

  const queue: number[] = [];
  const seen = new Set<number>();

  const tryEnqueue = (frame: number) => {
    if (frame < 1 || frame > totalFrames) return;
    if (seen.has(frame)) return;
    if (loadedFrames.has(frame) || failedFrames.has(frame) || inFlightFrames.has(frame)) return;
    seen.add(frame);
    queue.push(frame);
  };

  const center = Math.round(clamp(currentFrame, 1, totalFrames));

  // 1. Exact active frame has absolute top priority.
  tryEnqueue(center);

  // 2. Interleave nearby frames progressively in both directions (biased toward travel direction).
  const maxStep = Math.max(aheadCount, behindCount);
  for (let step = 1; step <= maxStep; step += 1) {
    if (step <= aheadCount) {
      tryEnqueue(center + direction * step);
    }
    if (step <= behindCount) {
      tryEnqueue(center - direction * step);
    }
  }

  // 3. Coarse anchor keyframes so fast scrubbing lands near a preloaded frame.
  const anchors = computeAnchorFrames(totalFrames, anchorStride);
  const sortedAnchors = Array.from(anchors).sort(
    (a, b) => Math.abs(a - center) - Math.abs(b - center),
  );
  for (const anchor of sortedAnchors) {
    tryEnqueue(anchor);
  }

  return queue;
}

/**
 * Computes an optimal Canvas devicePixelRatio that preserves sharp automotive detail
 * while avoiding excessive pixel fill-rate overhead on mobile GPUs.
 */
export function computeOptimalCanvasDpr(viewportWidth: number, devicePixelRatio: number = 1): number {
  const safeDpr = Number.isFinite(devicePixelRatio) && devicePixelRatio > 0 ? devicePixelRatio : 1;
  if (viewportWidth < 768) {
    return Math.min(safeDpr, 1.5);
  }
  return Math.min(safeDpr, 2);
}

/**
 * Finds the closest already-loaded frame to targetFrame so rapid scrolling
 * never flickers black while a frame is still decoding.
 */
export function findNearestLoadedFrame(
  targetFrame: number,
  loadedFrames: ReadonlySet<number>,
): number | null {
  if (loadedFrames.size === 0) return null;
  if (loadedFrames.has(targetFrame)) return targetFrame;

  let bestFrame: number | null = null;
  let bestDistance = Infinity;

  for (const candidate of loadedFrames) {
    const distance = Math.abs(candidate - targetFrame);
    if (
      distance < bestDistance ||
      (distance === bestDistance && bestFrame !== null && candidate < bestFrame)
    ) {
      bestDistance = distance;
      bestFrame = candidate;
    }
  }

  return bestFrame;
}

/**
 * Selects oldest non-protected frames to evict so memory remains bounded on mobile.
 */
export function selectFramesToEvict(options: EvictionOptions): number[] {
  const {
    cachedFrames,
    maxCachedFrames,
    currentFrame,
    protectedRadius,
    anchorFrames,
  } = options;

  const excess = cachedFrames.length - maxCachedFrames;
  if (excess <= 0) return [];

  const evictable = cachedFrames
    .filter(({frame}) => {
      if (anchorFrames.has(frame)) return false;
      if (Math.abs(frame - currentFrame) <= protectedRadius) return false;
      return true;
    })
    .sort((a, b) => a.lastUsedAt - b.lastUsedAt);

  return evictable.slice(0, excess).map((entry) => entry.frame);
}

/**
 * Computes destination rectangle for drawing a frame onto the canvas across
 * desktop, ultrawide, and portrait mobile aspect ratios.
 *
 * - 'cover': fills the entire canvas cleanly (crops horizontal edges on narrow screens).
 * - 'contain': preserves 100% of vehicle width/height inside the frame.
 * - 'adaptive': uses 'cover' on landscape/tablet viewports and smoothly blends
 *   toward a wide cinematic frame on tall portrait screens so the car is never overly cropped.
 */
export function computeCanvasDrawRect(
  sourceWidth: number,
  sourceHeight: number,
  canvasWidth: number,
  canvasHeight: number,
  fitMode: CanvasFitMode = 'adaptive',
): DrawRect {
  if (sourceWidth <= 0 || sourceHeight <= 0 || canvasWidth <= 0 || canvasHeight <= 0) {
    return {x: 0, y: 0, width: Math.max(0, canvasWidth), height: Math.max(0, canvasHeight)};
  }

  const sourceAspect = sourceWidth / sourceHeight;
  const canvasAspect = canvasWidth / canvasHeight;

  const coverScale = Math.max(canvasWidth / sourceWidth, canvasHeight / sourceHeight);
  const containScale = Math.min(canvasWidth / sourceWidth, canvasHeight / sourceHeight);

  let scale = coverScale;

  if (fitMode === 'contain') {
    scale = containScale;
  } else if (fitMode === 'adaptive') {
    if (canvasAspect < 0.85 && sourceAspect > 1.2) {
      // Portrait mobile screen with landscape 16:9 car sequence:
      // Blend toward contain so the full silhouette remains legible without extreme cropping.
      scale = containScale + (coverScale - containScale) * 0.22;
    } else if (canvasAspect > 1.15 && sourceAspect < 0.85) {
      // Widescreen desktop with vertical 9:16 (1080x1920) sequence:
      // Preserve 100% vertical framing integrity so grille, wheels, and cabin are never sliced off.
      scale = containScale;
    } else {
      scale = coverScale;
    }
  }

  const width = sourceWidth * scale;
  const height = sourceHeight * scale;
  const x = (canvasWidth - width) / 2;
  const y = (canvasHeight - height) / 2;

  return {x, y, width, height};
}

/**
 * Determines whether the foreground draw rect leaves horizontal or vertical margins
 * on the canvas where a subtle blurred ambient matte should fill the widescreen stage.
 */
export function shouldRenderAmbientBackdrop(
  drawRect: DrawRect,
  canvasWidth: number,
  canvasHeight: number,
): boolean {
  return drawRect.width < canvasWidth - 2 || drawRect.height < canvasHeight - 2;
}

/**
 * Formats a frame number as a 3-digit editorial counter (e.g. "001", "220", "439").
 */
export function formatEditorialFrameNumber(frameIndex: number, totalFrames: number = DEFAULT_TOTAL_FRAMES): string {
  const digits = Math.max(3, String(totalFrames).length);
  const clamped = Math.round(clamp(frameIndex, 1, Math.max(1, totalFrames)));
  return String(clamped).padStart(digits, '0');
}
