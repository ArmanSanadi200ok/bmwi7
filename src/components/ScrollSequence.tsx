import {useCallback, useEffect, useRef, useState} from 'react';
import {ArrowDown, Layers} from 'lucide-react';
import {
  buildPreloadQueue,
  calculateScrollProgress,
  type CanvasFitMode,
  computeAnchorFrames,
  computeCanvasDrawRect,
  computeOptimalCanvasDpr,
  DEFAULT_BASE_PATH,
  DEFAULT_TOTAL_FRAMES,
  findNearestLoadedFrame,
  formatEditorialFrameNumber,
  formatFramePath,
  progressToFrameIndex,
  selectFramesToEvict,
  shouldRenderAmbientBackdrop,
} from '../utils/scrollSequence';
import {renderStudioPlaceholder} from '../utils/placeholderRenderer';

export interface ScrollSequenceProps {
  /** Total number of WebP frames in the sequence (default: 439). */
  totalFrames?: number;
  /** Public URL directory where frame_0001.webp..frame_0439.webp live (default: "/sequence"). */
  basePath?: string;
  /** Filename prefix before the zero-padded frame index (default: "frame_"). */
  framePrefix?: string;
  /** Image file extension (default: "webp"). */
  frameExtension?: string;
  /** Zero-padding width for frame filenames (default: 4 -> 0001..0439). */
  padLength?: number;
  /** Controls aspect-ratio scaling across desktop and mobile viewports (default: "adaptive"). */
  fitMode?: CanvasFitMode;
  /** Tailwind height class controlling the scroll runway length while the hero stays pinned. */
  runwayHeightClass?: string;
  /** Maximum decoded frames retained in memory via LRU eviction (default: 240). */
  maxCachedFrames?: number;
  /** Maximum simultaneous image requests during progressive preloading (default: 4). */
  maxConcurrency?: number;
  /**
   * Indicates whether local WebP frames were detected at build/dev time.
   * When false, renders the scroll-driven studio placeholder without issuing 404 requests.
   */
  framesAvailable?: boolean;
  /** Optional callback to open the Sequence Asset Setup Guide modal. */
  onOpenSequenceGuide?: () => void;
  /** Optional callback for the primary hero CTA. */
  onExploreExterior?: () => void;
}

interface CachedFrameEntry {
  image: HTMLImageElement;
  lastUsedAt: number;
}

type SequenceMode = 'loading' | 'sequence' | 'placeholder';

interface SequenceBootState {
  mode: SequenceMode;
  initialLoadPercent: number;
}

// Persistent module-level decoded frame cache so frames are never re-requested across mounts.
const PERSISTENT_FRAME_CACHE = new Map<string, HTMLImageElement>();

export function ScrollSequence({
  totalFrames = DEFAULT_TOTAL_FRAMES,
  basePath = DEFAULT_BASE_PATH,
  framePrefix = 'frame_',
  frameExtension = 'webp',
  padLength = 4,
  fitMode = 'adaptive',
  runwayHeightClass = 'h-[380vh] md:h-[320vh]',
  maxCachedFrames = 240,
  maxConcurrency = 4,
  framesAvailable = false,
  onOpenSequenceGuide,
  onExploreExterior,
}: ScrollSequenceProps) {
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ambientCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // DOM refs for 60fps requestAnimationFrame updates with zero React re-renders on scroll
  const frameCounterRef = useRef<HTMLSpanElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const scrollCueRef = useRef<HTMLDivElement | null>(null);
  const introOverlayRef = useRef<HTMLDivElement | null>(null);
  const chapterOneRef = useRef<HTMLDivElement | null>(null);
  const chapterTwoRef = useRef<HTMLDivElement | null>(null);

  // Mutable refs keep scroll rendering strictly outside React re-renders.
  const cacheRef = useRef<Map<number, CachedFrameEntry>>(new Map());
  const failedRef = useRef<Set<number>>(new Set());
  const inFlightRef = useRef<Set<number>>(new Set());
  const queueRef = useRef<number[]>([]);
  const anchorFramesRef = useRef<Set<number>>(computeAnchorFrames(totalFrames, 36));

  const currentFrameRef = useRef<number>(1);
  const lastFrameRef = useRef<number>(1);
  const lastDrawnFrameRef = useRef<number | null>(null);
  const forceCanvasRedrawRef = useRef<boolean>(true);
  const currentProgressRef = useRef<number>(0);
  const directionRef = useRef<1 | -1>(1);
  const canvasSizeRef = useRef<{width: number; height: number; dpr: number}>({
    width: 0,
    height: 0,
    dpr: 1,
  });
  const modeRef = useRef<SequenceMode>(framesAvailable ? 'loading' : 'placeholder');
  const rafIdRef = useRef<number | null>(null);
  const tickCounterRef = useRef<number>(0);

  // React state is updated ONLY during initial boot/mode changes — never on scroll events.
  const [bootState, setBootState] = useState<SequenceBootState>({
    mode: framesAvailable ? 'loading' : 'placeholder',
    initialLoadPercent: 0,
  });

  const getFrameSrc = useCallback(
    (frame: number) =>
      formatFramePath(frame, totalFrames, {
        basePath,
        prefix: framePrefix,
        extension: frameExtension,
        padLength,
      }),
    [basePath, frameExtension, framePrefix, padLength, totalFrames],
  );

  /**
   * Updates lightweight DOM overlay transforms, opacities, and frame counter directly inside
   * requestAnimationFrame so scrolling never triggers a React component re-render.
   */
  const syncDomOverlays = useCallback(
    (frame: number, progress: number) => {
      if (runwayRef.current) {
        runwayRef.current.dataset.frame = String(frame);
      }

      if (frameCounterRef.current) {
        const formatted = formatEditorialFrameNumber(frame, totalFrames);
        if (frameCounterRef.current.textContent !== formatted) {
          frameCounterRef.current.textContent = formatted;
        }
      }

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${Math.max(0.01, progress).toFixed(4)})`;
      }

      if (scrollCueRef.current) {
        scrollCueRef.current.style.opacity = progress < 0.04 ? '1' : '0';
      }

      if (introOverlayRef.current) {
        const introOpacity = Math.max(0, Math.min(1, 1 - progress / 0.14));
        const introTranslateY = progress * -48;
        introOverlayRef.current.style.opacity = introOpacity.toFixed(3);
        introOverlayRef.current.style.transform = `translate3d(0, ${introTranslateY.toFixed(1)}px, 0)`;
        introOverlayRef.current.style.visibility = introOpacity <= 0.01 ? 'hidden' : 'visible';
      }

      if (chapterOneRef.current) {
        const ch1Opacity = computeWindowOpacity(progress, 0.24, 0.34, 0.46, 0.56);
        chapterOneRef.current.style.opacity = ch1Opacity.toFixed(3);
        chapterOneRef.current.style.transform = `translate3d(0, ${((1 - ch1Opacity) * 16).toFixed(1)}px, 0)`;
        chapterOneRef.current.setAttribute('aria-hidden', String(ch1Opacity < 0.1));
      }

      if (chapterTwoRef.current) {
        const ch2Opacity = computeWindowOpacity(progress, 0.62, 0.72, 0.84, 0.94);
        chapterTwoRef.current.style.opacity = ch2Opacity.toFixed(3);
        chapterTwoRef.current.style.transform = `translate3d(0, ${((1 - ch2Opacity) * 16).toFixed(1)}px, 0)`;
        chapterTwoRef.current.setAttribute('aria-hidden', String(ch2Opacity < 0.1));
      }
    },
    [totalFrames],
  );

  /**
   * Renders the current frame onto the Canvas inside requestAnimationFrame.
   * When the exact target frame is not ready yet, retains the previous rendered
   * or nearest cached frame so the canvas never flashes blank.
   */
  const drawFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const {width, height, dpr} = canvasSizeRef.current;
    if (width <= 0 || height <= 0) return;

    const targetFrame = currentFrameRef.current;
    const progress = currentProgressRef.current;

    if (modeRef.current === 'sequence' || modeRef.current === 'loading') {
      let resolvedFrame: number | null = null;
      if (cacheRef.current.has(targetFrame)) {
        resolvedFrame = targetFrame;
      } else {
        const loadedSet = new Set(cacheRef.current.keys());
        resolvedFrame =
          findNearestLoadedFrame(targetFrame, loadedSet) ?? lastDrawnFrameRef.current;
      }

      const entry = resolvedFrame !== null ? cacheRef.current.get(resolvedFrame) : undefined;

      if (entry && entry.image.complete && entry.image.naturalWidth > 0) {
        entry.lastUsedAt = ++tickCounterRef.current;

        // Skip redundant pixel compositing if the exact resolved frame is already on screen
        // and the canvas dimensions have not changed.
        if (
          resolvedFrame === lastDrawnFrameRef.current &&
          !forceCanvasRedrawRef.current &&
          canvas.dataset.renderedFrame === String(resolvedFrame)
        ) {
          return;
        }

        lastDrawnFrameRef.current = resolvedFrame;
        forceCanvasRedrawRef.current = false;
        canvas.dataset.renderedFrame = String(resolvedFrame);
        canvas.dataset.imageSize = `${entry.image.naturalWidth}x${entry.image.naturalHeight}`;

        ctx.save();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        ctx.fillStyle = '#050507';
        ctx.fillRect(0, 0, width, height);

        const rect = computeCanvasDrawRect(
          entry.image.naturalWidth,
          entry.image.naturalHeight,
          width,
          height,
          fitMode,
        );
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        // For vertical 9:16 frames on widescreen desktop, render an atmospheric ambient backdrop
        // using a compact 96x54 offscreen buffer rather than an expensive full-resolution blur filter.
        if (shouldRenderAmbientBackdrop(rect, width, height)) {
          let ambientCanvas = ambientCanvasRef.current;
          if (!ambientCanvas) {
            ambientCanvas = document.createElement('canvas');
            ambientCanvas.width = 96;
            ambientCanvas.height = 54;
            ambientCanvasRef.current = ambientCanvas;
          }
          const ambientCtx = ambientCanvas.getContext('2d');
          if (ambientCtx) {
            const coverRect = computeCanvasDrawRect(
              entry.image.naturalWidth,
              entry.image.naturalHeight,
              ambientCanvas.width,
              ambientCanvas.height,
              'cover',
            );
            ambientCtx.clearRect(0, 0, ambientCanvas.width, ambientCanvas.height);
            ambientCtx.drawImage(
              entry.image,
              coverRect.x,
              coverRect.y,
              coverRect.width,
              coverRect.height,
            );
            ctx.save();
            ctx.globalAlpha = 0.34;
            ctx.drawImage(ambientCanvas, 0, 0, width, height);
            ctx.restore();
          }

          // Soft radial obsidian vignette pulling focus onto the centered crisp frame
          const vignette = ctx.createRadialGradient(
            width * 0.5,
            height * 0.5,
            rect.width * 0.35,
            width * 0.5,
            height * 0.5,
            Math.max(width, height) * 0.72,
          );
          vignette.addColorStop(0, 'rgba(5, 5, 7, 0.12)');
          vignette.addColorStop(1, 'rgba(5, 5, 7, 0.86)');
          ctx.fillStyle = vignette;
          ctx.fillRect(0, 0, width, height);
        }

        // Crisp full-resolution foreground frame
        ctx.drawImage(entry.image, rect.x, rect.y, rect.width, rect.height);

        // Subtle feathered vertical edge transitions when portrait frame sits on widescreen stage
        if (rect.x > 4) {
          const featherWidth = Math.min(72, rect.width * 0.16);
          const leftFeather = ctx.createLinearGradient(rect.x, 0, rect.x + featherWidth, 0);
          leftFeather.addColorStop(0, 'rgba(5, 5, 7, 0.75)');
          leftFeather.addColorStop(1, 'rgba(5, 5, 7, 0)');
          ctx.fillStyle = leftFeather;
          ctx.fillRect(rect.x, rect.y, featherWidth, rect.height);

          const rightEdge = rect.x + rect.width;
          const rightFeather = ctx.createLinearGradient(rightEdge - featherWidth, 0, rightEdge, 0);
          rightFeather.addColorStop(0, 'rgba(5, 5, 7, 0)');
          rightFeather.addColorStop(1, 'rgba(5, 5, 7, 0.75)');
          ctx.fillStyle = rightFeather;
          ctx.fillRect(rightEdge - featherWidth, rect.y, featherWidth, rect.height);
        }

        // Subtle top and bottom scrims keep header and editorial chrome crisp over bright frames
        const topScrim = ctx.createLinearGradient(0, 0, 0, height * 0.28);
        topScrim.addColorStop(0, 'rgba(5, 5, 7, 0.68)');
        topScrim.addColorStop(1, 'rgba(5, 5, 7, 0)');
        ctx.fillStyle = topScrim;
        ctx.fillRect(0, 0, width, height * 0.28);

        const bottomScrim = ctx.createLinearGradient(0, height * 0.66, 0, height);
        bottomScrim.addColorStop(0, 'rgba(5, 5, 7, 0)');
        bottomScrim.addColorStop(1, 'rgba(5, 5, 7, 0.88)');
        ctx.fillStyle = bottomScrim;
        ctx.fillRect(0, height * 0.66, width, height * 0.34);

        ctx.restore();
        return;
      }

      // If at least one real frame has already been drawn, retain the existing canvas pixels
      // rather than flashing to placeholder or a blank screen.
      if (lastDrawnFrameRef.current !== null) {
        return;
      }
    }

    // Graceful fallback before first frame loads or when sequence assets are absent
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    canvas.dataset.renderedFrame = 'placeholder';
    renderStudioPlaceholder(ctx, width, height, {
      progress,
      frameIndex: targetFrame,
      totalFrames,
    });
    ctx.restore();
  }, [fitMode, totalFrames]);

  /**
   * Evicts distant frames beyond maxCachedFrames while protecting anchor keyframes
   * and the immediate neighborhood around the visitor's active scroll frame.
   */
  const evictDistantFrames = useCallback(() => {
    if (cacheRef.current.size <= maxCachedFrames) return;
    const cachedFrames = Array.from(cacheRef.current.entries()).map(([frame, entry]) => ({
      frame,
      lastUsedAt: entry.lastUsedAt,
    }));
    const toEvict = selectFramesToEvict({
      cachedFrames,
      maxCachedFrames,
      currentFrame: currentFrameRef.current,
      protectedRadius: 28,
      anchorFrames: anchorFramesRef.current,
    });
    for (const frame of toEvict) {
      cacheRef.current.delete(frame);
    }
  }, [maxCachedFrames]);

  /**
   * Progressive bidirectional sliding-window image pump with max 4 concurrent loads
   * and asynchronous off-thread decoding.
   */
  const pumpPreloadQueue = useCallback(() => {
    if (!framesAvailable || modeRef.current === 'placeholder') return;

    const concurrencyCap = Math.max(1, Math.min(4, maxConcurrency));

    while (inFlightRef.current.size < concurrencyCap && queueRef.current.length > 0) {
      const nextFrame = queueRef.current.shift();
      if (nextFrame === undefined) break;
      if (
        cacheRef.current.has(nextFrame) ||
        failedRef.current.has(nextFrame) ||
        inFlightRef.current.has(nextFrame)
      ) {
        continue;
      }

      const src = getFrameSrc(nextFrame);
      const persistentHit = PERSISTENT_FRAME_CACHE.get(src);
      if (persistentHit && persistentHit.complete && persistentHit.naturalWidth > 0) {
        cacheRef.current.set(nextFrame, {
          image: persistentHit,
          lastUsedAt: ++tickCounterRef.current,
        });
        if (modeRef.current === 'loading') {
          modeRef.current = 'sequence';
          setBootState({mode: 'sequence', initialLoadPercent: 100});
        }
        continue;
      }

      inFlightRef.current.add(nextFrame);
      const img = new Image();
      img.decoding = 'async';
      img.src = src;

      const handleDone = () => {
        inFlightRef.current.delete(nextFrame);
        pumpPreloadQueue();
      };

      const commitDecodedFrame = () => {
        PERSISTENT_FRAME_CACHE.set(src, img);
        cacheRef.current.set(nextFrame, {
          image: img,
          lastUsedAt: ++tickCounterRef.current,
        });
        evictDistantFrames();

        if (modeRef.current === 'loading') {
          const bootTarget = Math.min(8, totalFrames);
          const loadedCount = cacheRef.current.size;
          const pct = Math.min(100, Math.round((loadedCount / bootTarget) * 100));
          if (cacheRef.current.has(currentFrameRef.current) || loadedCount >= 1) {
            modeRef.current = 'sequence';
          }
          setBootState((prev) =>
            prev.mode === modeRef.current && prev.initialLoadPercent === pct
              ? prev
              : {mode: modeRef.current, initialLoadPercent: pct},
          );
        }

        // Redraw on next animation frame if this frame is the active frame or closer than what was last drawn
        const target = currentFrameRef.current;
        const prevDrawn = lastDrawnFrameRef.current;
        const prevDistance = prevDrawn === null ? Infinity : Math.abs(prevDrawn - target);
        const newDistance = Math.abs(nextFrame - target);
        if (nextFrame === target || newDistance < prevDistance) {
          drawFrame();
        }
        handleDone();
      };

      img.onload = () => {
        if (typeof img.decode === 'function') {
          img.decode().then(commitDecodedFrame, commitDecodedFrame);
        } else {
          commitDecodedFrame();
        }
      };

      img.onerror = () => {
        failedRef.current.add(nextFrame);
        if (cacheRef.current.size === 0 && failedRef.current.size >= 3) {
          modeRef.current = 'placeholder';
          queueRef.current = [];
          setBootState((prev) => ({...prev, mode: 'placeholder'}));
          drawFrame();
        }
        handleDone();
      };
    }
  }, [drawFrame, evictDistantFrames, framesAvailable, getFrameSrc, maxConcurrency, totalFrames]);

  const refreshPreloadWindow = useCallback(() => {
    if (!framesAvailable || modeRef.current === 'placeholder') return;

    queueRef.current = buildPreloadQueue({
      currentFrame: currentFrameRef.current,
      totalFrames,
      direction: directionRef.current,
      aheadCount: 18,
      behindCount: 10,
      anchorStride: 36,
      loadedFrames: new Set(cacheRef.current.keys()),
      failedFrames: failedRef.current,
      inFlightFrames: inFlightRef.current,
    });
    pumpPreloadQueue();
  }, [framesAvailable, pumpPreloadQueue, totalFrames]);

  /**
   * Reads exact scroll position and maps it deterministically to frame [1..439].
   * Executes strictly inside requestAnimationFrame with zero React state updates.
   */
  const syncFromScroll = useCallback(() => {
    const runway = runwayRef.current;
    if (!runway) return;

    const rect = runway.getBoundingClientRect();
    const viewportHeight = window.innerHeight || 1;
    const progress = calculateScrollProgress(rect.top, rect.height, viewportHeight);
    const frame = progressToFrameIndex(progress, totalFrames);

    if (frame !== lastFrameRef.current) {
      directionRef.current = frame > lastFrameRef.current ? 1 : -1;
      lastFrameRef.current = frame;
    }

    const frameChanged = frame !== currentFrameRef.current;
    currentFrameRef.current = frame;
    currentProgressRef.current = progress;

    syncDomOverlays(frame, progress);
    drawFrame();

    if (frameChanged) {
      refreshPreloadWindow();
    }
  }, [drawFrame, refreshPreloadWindow, syncDomOverlays, totalFrames]);

  // Set up ResizeObserver + mobile-aware high-DPI Canvas sizing
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const updateCanvasSize = () => {
      const parent = canvas.parentElement;
      const cssWidth = parent ? parent.clientWidth : window.innerWidth;
      const cssHeight = parent ? parent.clientHeight : window.innerHeight;
      const dpr = computeOptimalCanvasDpr(cssWidth, window.devicePixelRatio || 1);

      const targetPixelWidth = Math.max(1, Math.round(cssWidth * dpr));
      const targetPixelHeight = Math.max(1, Math.round(cssHeight * dpr));

      if (
        canvas.width !== targetPixelWidth ||
        canvas.height !== targetPixelHeight ||
        canvasSizeRef.current.width !== cssWidth ||
        canvasSizeRef.current.height !== cssHeight
      ) {
        canvasSizeRef.current = {width: cssWidth, height: cssHeight, dpr};
        canvas.width = targetPixelWidth;
        canvas.height = targetPixelHeight;
        forceCanvasRedrawRef.current = true;
        drawFrame();
      }
    };

    updateCanvasSize();

    const resizeObserver = new ResizeObserver(() => {
      updateCanvasSize();
      syncFromScroll();
    });
    if (canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }

    return () => {
      resizeObserver.disconnect();
    };
  }, [drawFrame, syncFromScroll]);

  // Attach passive scroll listener with single-frame RAF coalescing (stops immediately when scroll stops)
  useEffect(() => {
    anchorFramesRef.current = computeAnchorFrames(totalFrames, 36);
    modeRef.current = framesAvailable ? 'loading' : 'placeholder';

    syncFromScroll();
    if (framesAvailable) {
      refreshPreloadWindow();
    }

    const onScroll = () => {
      if (rafIdRef.current !== null) return;
      rafIdRef.current = window.requestAnimationFrame(() => {
        rafIdRef.current = null;
        syncFromScroll();
      });
    };

    window.addEventListener('scroll', onScroll, {passive: true});
    window.addEventListener('resize', onScroll, {passive: true});

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [framesAvailable, refreshPreloadWindow, syncFromScroll, totalFrames]);

  const initialFormattedFrame = formatEditorialFrameNumber(currentFrameRef.current, totalFrames);
  const formattedTotal = formatEditorialFrameNumber(totalFrames, totalFrames);

  return (
    <section
      id="top"
      ref={runwayRef}
      data-testid="scroll-sequence"
      data-frame={currentFrameRef.current}
      data-total-frames={totalFrames}
      data-mode={bootState.mode}
      aria-label="BMW 7 Series and i7 Facelift Concept Scroll Showcase"
      className={`relative w-full bg-[#050507] ${runwayHeightClass}`}
    >
      {/* Sticky full-viewport stage keeping the vehicle pinned across all 439 frames */}
      <div className="sticky top-0 h-[100dvh] w-full overflow-hidden">
        <canvas
          ref={canvasRef}
          data-testid="scroll-sequence-canvas"
          aria-hidden="true"
          className="block h-full w-full"
        />

        {/* Progressive initial loading indicator (only visible while real WebP frames boot) */}
        {bootState.mode === 'loading' && (
          <div
            role="status"
            aria-live="polite"
            className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#050507]/70 backdrop-blur-xs"
          >
            <p className="text-xs font-medium tracking-[0.18em] text-[#C8CDD6]">
              Loading sequence
            </p>
            <div className="mt-4 h-px w-48 overflow-hidden bg-white/15">
              <div
                className="h-full bg-white transition-transform duration-150 origin-left"
                style={{transform: `scaleX(${Math.max(0.08, bootState.initialLoadPercent / 100)})`}}
              />
            </div>
            <p className="mt-3 font-mono text-xs tabular-nums text-[#9299A6]">
              {bootState.initialLoadPercent}%
            </p>
          </div>
        )}

        {/* Opening Hero Editorial Overlay — yields gracefully as the sequence begins */}
        <div
          ref={introOverlayRef}
          className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between px-6 pt-24 pb-20 sm:px-10 lg:px-16"
          style={{
            opacity: 1,
            transform: 'translate3d(0, 0px, 0)',
            visibility: 'visible',
          }}
        >
          <div className="mx-auto flex w-full max-w-[1280px] flex-col items-start pt-6 sm:pt-10 lg:pt-14">
            <div className="flex items-center gap-2.5 text-xs font-medium tracking-[0.06em] text-[#A4AAB6]">
              <span>BMW 7 Series</span>
              <span aria-hidden="true">·</span>
              <span>BMW i7</span>
              <span aria-hidden="true">·</span>
              <span>Facelift Concept</span>
            </div>

            <h1 className="mt-5 max-w-2xl font-display text-[clamp(2.35rem,4.8vw,4.25rem)] font-light leading-[1.06] tracking-[-0.025em] text-[#F5F6F8]">
              Monolithic form.
              <br />
              Illuminated poise.
            </h1>

            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-[#A4AAB6] sm:text-base">
              An architectural study in flagship presence, sculptural calm, and next-generation
              light design. Scroll smoothly to guide the concept through every angle.
            </p>

            <div className="pointer-events-auto mt-7 flex items-center sm:mt-8">
              <button
                type="button"
                onClick={onExploreExterior}
                className="inline-flex min-h-[44px] items-center justify-center rounded-sm bg-[#F5F6F8] px-6 py-2.5 text-sm font-medium text-[#050507] transition-colors duration-200 hover:bg-white whitespace-nowrap shrink-0"
              >
                Explore Exterior Design
              </button>
            </div>
          </div>

          <div />
        </div>

        {/* Mid-sequence subtle chapter whisper 1 */}
        <div
          ref={chapterOneRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-24 z-10 px-6 sm:px-10 lg:px-16"
          style={{
            opacity: 0,
            transform: 'translate3d(0, 16px, 0)',
          }}
        >
          <div className="mx-auto max-w-[1280px]">
            <p className="text-xs font-medium tracking-[0.06em] text-[#A4AAB6]">
              01. Exterior Proportion
            </p>
            <p className="mt-2 max-w-md font-display text-2xl font-light tracking-tight text-[#F5F6F8] sm:text-3xl">
              Taut shoulder lines meet an uninterrupted horizon silhouette.
            </p>
          </div>
        </div>

        {/* Mid-sequence subtle chapter whisper 2 */}
        <div
          ref={chapterTwoRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-24 z-10 px-6 sm:px-10 lg:px-16"
          style={{
            opacity: 0,
            transform: 'translate3d(0, 16px, 0)',
          }}
        >
          <div className="mx-auto flex max-w-[1280px] flex-col items-start lg:items-end lg:text-right">
            <p className="text-xs font-medium tracking-[0.06em] text-[#A4AAB6]">
              02. Light Architecture
            </p>
            <p className="mt-2 max-w-md font-display text-2xl font-light tracking-tight text-[#F5F6F8] sm:text-3xl">
              Precision contour illumination frames the face with quiet authority.
            </p>
          </div>
        </div>

        {/* Minimal Bottom Frame Progression Rail */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 px-6 pb-6 sm:px-10 lg:px-16">
          <div className="mx-auto flex w-full max-w-[1280px] items-center justify-between gap-6 border-t border-white/[0.08] pt-3.5">
            {/* Left: Scroll direction prompt at opening / concise frame index */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 font-mono text-xs tabular-nums text-[#C8CDD6]">
                <span ref={frameCounterRef} data-testid="sequence-frame-counter">
                  {initialFormattedFrame}
                </span>
                <span className="text-white/30">/</span>
                <span className="text-[#9299A6]">{formattedTotal}</span>
              </div>

              <div
                aria-hidden="true"
                className="hidden h-px w-28 overflow-hidden bg-white/15 sm:block md:w-44"
              >
                <div
                  ref={progressBarRef}
                  className="h-full origin-left bg-[#F5F6F8]"
                  style={{transform: 'scaleX(0.01)'}}
                />
              </div>
            </div>

            {/* Center: Scroll cue that quietly fades once scrolling starts */}
            <div
              ref={scrollCueRef}
              className="hidden items-center gap-2 text-xs text-[#9299A6] transition-opacity duration-300 md:flex"
              style={{opacity: 1}}
            >
              <span>Scroll to advance sequence</span>
              <ArrowDown className="h-3.5 w-3.5 text-[#C8CDD6]" aria-hidden="true" />
            </div>

            {/* Right: Placeholder asset setup shortcut (only when real WebP frames are not yet placed) */}
            <div className="pointer-events-auto flex items-center">
              {bootState.mode === 'placeholder' && onOpenSequenceGuide ? (
                <button
                  type="button"
                  onClick={onOpenSequenceGuide}
                  className="inline-flex min-h-[36px] items-center gap-2 text-xs font-medium text-[#A4AAB6] transition-colors duration-200 hover:text-white whitespace-nowrap shrink-0"
                >
                  <Layers className="h-3.5 w-3.5 text-[#C8CDD6]" aria-hidden="true" />
                  <span>Sequence Guide</span>
                </button>
              ) : (
                <span className="text-xs text-[#9299A6] whitespace-nowrap">
                  Scroll-controlled study
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function computeWindowOpacity(
  progress: number,
  fadeInStart: number,
  fadeInEnd: number,
  fadeOutStart: number,
  fadeOutEnd: number,
): number {
  if (progress <= fadeInStart || progress >= fadeOutEnd) return 0;
  if (progress < fadeInEnd) {
    return (progress - fadeInStart) / (fadeInEnd - fadeInStart);
  }
  if (progress > fadeOutStart) {
    return 1 - (progress - fadeOutStart) / (fadeOutEnd - fadeOutStart);
  }
  return 1;
}
