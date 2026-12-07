import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPreloadQueue,
  calculateScrollProgress,
  computeAnchorFrames,
  computeCanvasDrawRect,
  computeOptimalCanvasDpr,
  DEFAULT_TOTAL_FRAMES,
  findNearestLoadedFrame,
  formatEditorialFrameNumber,
  formatFramePath,
  progressToFrameIndex,
  selectFramesToEvict,
  shouldRenderAmbientBackdrop,
} from './scrollSequence';

test('formatFramePath produces 4-digit zero-padded WebP paths from 0001 to 0439', () => {
  assert.equal(formatFramePath(1), '/sequence/frame_0001.webp');
  assert.equal(formatFramePath(42), '/sequence/frame_0042.webp');
  assert.equal(formatFramePath(439), '/sequence/frame_0439.webp');
  // Out-of-bounds clamping
  assert.equal(formatFramePath(0), '/sequence/frame_0001.webp');
  assert.equal(formatFramePath(999), '/sequence/frame_0439.webp');
  // Trailing slash normalization
  assert.equal(formatFramePath(7, 439, {basePath: '/custom/seq/'}), '/custom/seq/frame_0007.webp');
});

test('scroll progress maps monotonically forward on scroll down and reverses on scroll up', () => {
  const runwayHeight = 5000;
  const viewportHeight = 1000; // scrollable distance = 4000

  const pStart = calculateScrollProgress(0, runwayHeight, viewportHeight);
  const pMid = calculateScrollProgress(-2000, runwayHeight, viewportHeight);
  const pEnd = calculateScrollProgress(-4000, runwayHeight, viewportHeight);
  const pPast = calculateScrollProgress(-4800, runwayHeight, viewportHeight);
  const pBefore = calculateScrollProgress(250, runwayHeight, viewportHeight);

  assert.equal(pStart, 0);
  assert.equal(pMid, 0.5);
  assert.equal(pEnd, 1);
  assert.equal(pPast, 1);
  assert.equal(pBefore, 0);

  const fStart = progressToFrameIndex(pStart, DEFAULT_TOTAL_FRAMES);
  const fMid = progressToFrameIndex(pMid, DEFAULT_TOTAL_FRAMES);
  const fEnd = progressToFrameIndex(pEnd, DEFAULT_TOTAL_FRAMES);

  assert.equal(fStart, 1);
  assert.equal(fMid, 220);
  assert.equal(fEnd, 439);

  // Scrolling back up reverses cleanly
  const pBack = calculateScrollProgress(-1000, runwayHeight, viewportHeight);
  const fBack = progressToFrameIndex(pBack, DEFAULT_TOTAL_FRAMES);
  assert.ok(fBack < fMid && fBack > fStart);

  // Stationary scroll yields the exact same frame (deterministic freeze)
  assert.equal(progressToFrameIndex(pBack, DEFAULT_TOTAL_FRAMES), fBack);
});

test('buildPreloadQueue prioritizes active frame, biases toward scroll direction, and never queues all 439 frames', () => {
  const forwardQueue = buildPreloadQueue({
    currentFrame: 100,
    totalFrames: 439,
    direction: 1,
    aheadCount: 12,
    behindCount: 4,
    anchorStride: 50,
    loadedFrames: new Set([101]),
    failedFrames: new Set([103]),
    inFlightFrames: new Set([102]),
  });

  // Active frame first
  assert.equal(forwardQueue[0], 100);
  // Already loaded/in-flight/failed frames are skipped
  assert.equal(forwardQueue.includes(101), false);
  assert.equal(forwardQueue.includes(102), false);
  assert.equal(forwardQueue.includes(103), false);
  // Lookahead frame 104 is prioritized over distant anchors
  assert.ok(forwardQueue.indexOf(104) < forwardQueue.indexOf(439));
  // Never queues all 439 frames at once
  assert.ok(forwardQueue.length < 40);

  const reverseQueue = buildPreloadQueue({
    currentFrame: 100,
    totalFrames: 439,
    direction: -1,
    aheadCount: 10,
    behindCount: 3,
    anchorStride: 100,
    loadedFrames: new Set(),
    failedFrames: new Set(),
    inFlightFrames: new Set(),
  });

  assert.equal(reverseQueue[0], 100);
  assert.equal(reverseQueue[1], 99);
  assert.ok(reverseQueue.includes(90));
  assert.equal(reverseQueue.includes(108), false);
});

test('findNearestLoadedFrame returns exact hit or closest fallback without black flashes', () => {
  assert.equal(findNearestLoadedFrame(50, new Set()), null);
  assert.equal(findNearestLoadedFrame(50, new Set([1, 50, 100])), 50);
  assert.equal(findNearestLoadedFrame(52, new Set([1, 48, 55, 100])), 55);
  assert.equal(findNearestLoadedFrame(50, new Set([45, 55])), 45);
});

test('selectFramesToEvict preserves anchors and active window while enforcing cache cap', () => {
  const anchors = computeAnchorFrames(439, 50);
  const cachedFrames = [
    {frame: 1, lastUsedAt: 1}, // anchor - protected
    {frame: 10, lastUsedAt: 2}, // oldest evictable
    {frame: 20, lastUsedAt: 3}, // second oldest evictable
    {frame: 99, lastUsedAt: 4}, // within active window - protected
    {frame: 100, lastUsedAt: 5}, // active frame - protected
    {frame: 101, lastUsedAt: 6}, // within active window - protected
    {frame: 200, lastUsedAt: 7}, // newer evictable
  ];

  const evicted = selectFramesToEvict({
    cachedFrames,
    maxCachedFrames: 5,
    currentFrame: 100,
    protectedRadius: 5,
    anchorFrames: anchors,
  });

  assert.deepEqual(evicted, [10, 20]);
});

test('computeCanvasDrawRect adapts cleanly to desktop 16:9 and portrait mobile screens', () => {
  // Desktop 1440x900 with 1920x1080 source
  const desktopCover = computeCanvasDrawRect(1920, 1080, 1440, 900, 'cover');
  assert.ok(desktopCover.width >= 1440);
  assert.ok(desktopCover.height >= 900);

  // Portrait mobile 390x844 with 1920x1080 source
  const mobileContain = computeCanvasDrawRect(1920, 1080, 390, 844, 'contain');
  const mobileCover = computeCanvasDrawRect(1920, 1080, 390, 844, 'cover');
  const mobileAdaptive = computeCanvasDrawRect(1920, 1080, 390, 844, 'adaptive');

  assert.ok(mobileAdaptive.width > mobileContain.width);
  assert.ok(mobileAdaptive.width < mobileCover.width);

  // Portrait 1080x1920 source on Desktop 1440x900: preserves full vertical subject + ambient matte
  const portraitOnDesktop = computeCanvasDrawRect(1080, 1920, 1440, 900, 'adaptive');
  assert.equal(Math.round(portraitOnDesktop.height), 900);
  assert.ok(portraitOnDesktop.width < 1440);
  assert.equal(shouldRenderAmbientBackdrop(portraitOnDesktop, 1440, 900), true);

  // Portrait 1080x1920 source on Mobile 390x844: fills viewport edge-to-edge
  const portraitOnMobile = computeCanvasDrawRect(1080, 1920, 390, 844, 'adaptive');
  assert.ok(portraitOnMobile.width >= 390);
  assert.ok(portraitOnMobile.height >= 844);
  assert.equal(shouldRenderAmbientBackdrop(portraitOnMobile, 390, 844), false);
});

test('computeOptimalCanvasDpr caps mobile DPR to 1.5 and desktop DPR to 2', () => {
  assert.equal(computeOptimalCanvasDpr(390, 3), 1.5);
  assert.equal(computeOptimalCanvasDpr(390, 1.25), 1.25);
  assert.equal(computeOptimalCanvasDpr(1440, 3), 2);
  assert.equal(computeOptimalCanvasDpr(1440, 1), 1);
});

test('formatEditorialFrameNumber formats frame indices consistently', () => {
  assert.equal(formatEditorialFrameNumber(1, 439), '001');
  assert.equal(formatEditorialFrameNumber(48, 439), '048');
  assert.equal(formatEditorialFrameNumber(439, 439), '439');
});
