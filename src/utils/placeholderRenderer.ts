/**
 * Architectural Studio Light Chamber Renderer (Temporary Hero Placeholder)
 *
 * Renders an abstract, sculptural luxury automotive studio stage directly on
 * the HTML5 Canvas, driven 100% deterministically by the scroll-sequence
 * progress [0, 1] (frames 1..439).
 *
 * - Contains NO fake car photos and NO invented vehicle specifications.
 * - Moves smoothly forward on scroll down, reverses on scroll up, and freezes
 *   instantly on the exact frame when scrolling stops.
 */

export interface PlaceholderRenderState {
  progress: number;
  frameIndex: number;
  totalFrames: number;
}

export function renderStudioPlaceholder(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: PlaceholderRenderState,
): void {
  const {progress} = state;
  const cx = width * 0.5;
  const cy = height * 0.54;
  const minDim = Math.min(width, height);
  const isPortrait = height > width * 1.15;

  // 1. Deep obsidian architectural backdrop
  ctx.clearRect(0, 0, width, height);
  const bgGradient = ctx.createRadialGradient(
    cx + Math.sin(progress * Math.PI * 2) * width * 0.14,
    cy - height * 0.22,
    minDim * 0.04,
    cx,
    cy,
    Math.max(width, height) * 0.9,
  );
  bgGradient.addColorStop(0, '#141720');
  bgGradient.addColorStop(0.42, '#0A0B0F');
  bgGradient.addColorStop(1, '#040406');
  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, width, height);

  // 2. Subtle atmospheric overhead studio light-blade sweep (moves strictly with scroll progress)
  const sweepX = width * (0.18 + progress * 0.64);
  const overheadBeam = ctx.createRadialGradient(
    sweepX,
    height * 0.14,
    minDim * 0.02,
    sweepX,
    height * 0.34,
    width * (isPortrait ? 0.72 : 0.48),
  );
  overheadBeam.addColorStop(0, 'rgba(225, 232, 245, 0.14)');
  overheadBeam.addColorStop(0.45, 'rgba(130, 150, 185, 0.05)');
  overheadBeam.addColorStop(1, 'rgba(5, 5, 7, 0)');
  ctx.fillStyle = overheadBeam;
  ctx.fillRect(0, 0, width, height);

  // 3. Perspective architectural turntable stage rings (orbit angle driven by progress)
  const stageY = isPortrait ? height * 0.70 : cy + height * 0.17;
  const rxBase = isPortrait ? width * 0.41 : Math.min(width * 0.36, 560);
  const ryBase = rxBase * (isPortrait ? 0.23 : 0.185);
  const orbitAngle = progress * Math.PI * 1.65 - 0.35;

  // Floor reflection plane
  const floorGlow = ctx.createRadialGradient(
    cx,
    stageY,
    rxBase * 0.05,
    cx,
    stageY,
    rxBase * 1.25,
  );
  floorGlow.addColorStop(0, 'rgba(210, 220, 238, 0.10)');
  floorGlow.addColorStop(0.55, 'rgba(110, 125, 150, 0.035)');
  floorGlow.addColorStop(1, 'rgba(5, 5, 7, 0)');
  ctx.fillStyle = floorGlow;
  ctx.beginPath();
  ctx.ellipse(cx, stageY, rxBase * 1.32, ryBase * 1.6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Outer & inner precision turntable rings
  const rings = [
    {scale: 1.0, alpha: 0.24, lineWidth: 1.1},
    {scale: 0.78, alpha: 0.13, lineWidth: 0.85},
    {scale: 0.52, alpha: 0.08, lineWidth: 0.75},
  ];
  for (const ring of rings) {
    ctx.save();
    ctx.strokeStyle = `rgba(214, 220, 232, ${ring.alpha})`;
    ctx.lineWidth = ring.lineWidth;
    ctx.beginPath();
    ctx.ellipse(cx, stageY, rxBase * ring.scale, ryBase * ring.scale, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Subtle rotating degree ticks along the turntable perimeter
  const tickCount = 72;
  ctx.save();
  for (let i = 0; i < tickCount; i += 1) {
    const theta = (i / tickCount) * Math.PI * 2 + orbitAngle;
    const isMajor = i % 6 === 0;
    const innerR = isMajor ? 0.94 : 0.975;
    const outerR = 1.0;

    const x1 = cx + Math.cos(theta) * rxBase * innerR;
    const y1 = stageY + Math.sin(theta) * ryBase * innerR;
    const x2 = cx + Math.cos(theta) * rxBase * outerR;
    const y2 = stageY + Math.sin(theta) * ryBase * outerR;

    // Emphasize front-facing perspective ticks
    const depthFactor = (Math.sin(theta) + 1) * 0.5;
    const alpha = (isMajor ? 0.28 : 0.11) * (0.35 + depthFactor * 0.65);
    ctx.strokeStyle = `rgba(220, 226, 238, ${alpha.toFixed(3)})`;
    ctx.lineWidth = isMajor ? 1.1 : 0.7;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  ctx.restore();

  // 4. Sculptural Light-Sculpture Ribbon (abstract flagship silhouette & light-signature contour)
  // Shifts gracefully across perspective phases as the visitor scrolls 001 -> 439
  const sculptureWidth = isPortrait ? width * 0.78 : Math.min(width * 0.56, 780);
  const sculptureHeight = sculptureWidth * 0.24;
  const sculptureY = stageY - ryBase * 0.55;
  const yawShift = Math.sin(progress * Math.PI * 1.5 - Math.PI * 0.35) * sculptureWidth * 0.08;
  const liftOffset = Math.sin(progress * Math.PI) * (isPortrait ? 12 : 18);

  // Sweeping horizontal architectural horizon line
  const horizonY = stageY - ryBase * 0.06;
  const horizonGrad = ctx.createLinearGradient(cx - sculptureWidth * 0.9, horizonY, cx + sculptureWidth * 0.9, horizonY);
  horizonGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
  horizonGrad.addColorStop(0.25, 'rgba(200, 210, 228, 0.14)');
  horizonGrad.addColorStop(0.5, 'rgba(245, 248, 255, 0.30)');
  horizonGrad.addColorStop(0.75, 'rgba(200, 210, 228, 0.14)');
  horizonGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.strokeStyle = horizonGrad;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - sculptureWidth * 0.9, horizonY);
  ctx.lineTo(cx + sculptureWidth * 0.9, horizonY);
  ctx.stroke();

  // Abstract multi-layer silver roofline & shoulder contour arcs
  const contourLayers = [
    {offsetY: -sculptureHeight * 0.58 - liftOffset, spread: 0.44, opacity: 0.85, width: 1.8},
    {offsetY: -sculptureHeight * 0.44 - liftOffset * 0.7, spread: 0.50, opacity: 0.35, width: 1.0},
    {offsetY: -sculptureHeight * 0.22 - liftOffset * 0.4, spread: 0.54, opacity: 0.20, width: 0.85},
  ];

  contourLayers.forEach((layer, idx) => {
    const startX = cx - sculptureWidth * layer.spread + yawShift * 0.4;
    const endX = cx + sculptureWidth * layer.spread + yawShift * 0.4;
    const baseY = sculptureY + layer.offsetY * 0.15;
    const peakY = sculptureY + layer.offsetY;

    const lineGrad = ctx.createLinearGradient(startX, peakY, endX, peakY);
    const highlightPos = clamp01(0.18 + progress * 0.64);
    lineGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    lineGrad.addColorStop(Math.max(0.02, highlightPos - 0.18), `rgba(180, 192, 212, ${(layer.opacity * 0.35).toFixed(3)})`);
    lineGrad.addColorStop(highlightPos, `rgba(250, 252, 255, ${layer.opacity.toFixed(3)})`);
    lineGrad.addColorStop(Math.min(0.98, highlightPos + 0.18), `rgba(180, 192, 212, ${(layer.opacity * 0.35).toFixed(3)})`);
    lineGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');

    ctx.save();
    ctx.strokeStyle = lineGrad;
    ctx.lineWidth = layer.width;
    ctx.beginPath();
    ctx.moveTo(startX, baseY + sculptureHeight * 0.24);
    ctx.bezierCurveTo(
      cx - sculptureWidth * (0.28 - idx * 0.02) + yawShift,
      peakY - sculptureHeight * 0.08,
      cx + sculptureWidth * (0.14 + idx * 0.02) + yawShift,
      peakY - sculptureHeight * 0.05,
      endX,
      baseY + sculptureHeight * 0.18,
    );
    ctx.stroke();
    ctx.restore();
  });

  // 5. Twin Iconic Light-Blade Signature (subtle geometric illuminated contour bars)
  const signatureAlpha = 0.32 + Math.sin(progress * Math.PI) * 0.48;
  const sigSpread = sculptureWidth * (0.145 + Math.cos(progress * Math.PI * 1.4) * 0.025);
  const sigY = sculptureY - sculptureHeight * 0.14 - liftOffset * 0.35;
  const bladeLen = sculptureWidth * 0.075;

  const drawLightBlade = (xCenter: number, flip: 1 | -1) => {
    ctx.save();
    const grad = ctx.createLinearGradient(
      xCenter - bladeLen * flip,
      sigY,
      xCenter + bladeLen * flip,
      sigY,
    );
    grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    grad.addColorStop(0.35, `rgba(235, 243, 255, ${(signatureAlpha * 0.9).toFixed(3)})`);
    grad.addColorStop(0.7, `rgba(165, 200, 255, ${(signatureAlpha * 0.55).toFixed(3)})`);
    grad.addColorStop(1, 'rgba(28, 105, 212, 0)');

    ctx.strokeStyle = grad;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(xCenter - bladeLen * 0.9 * flip, sigY + 2);
    ctx.lineTo(xCenter + bladeLen * 0.85 * flip, sigY - 2);
    ctx.stroke();

    // Subtle soft aura beneath the light blade
    const glow = ctx.createRadialGradient(xCenter, sigY, 1, xCenter, sigY, bladeLen * 1.15);
    glow.addColorStop(0, `rgba(190, 216, 255, ${(signatureAlpha * 0.20).toFixed(3)})`);
    glow.addColorStop(1, 'rgba(28, 105, 212, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.ellipse(xCenter, sigY, bladeLen * 1.15, bladeLen * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  drawLightBlade(cx - sigSpread + yawShift * 0.6, -1);
  drawLightBlade(cx + sigSpread + yawShift * 0.6, 1);

  // Subtle central vertical kidney-contour twin framing lines
  const kidneyGap = sculptureWidth * 0.032;
  const kidneyHeight = sculptureHeight * 0.42;
  const kidneyAlpha = 0.14 + Math.sin(progress * Math.PI) * 0.24;
  ctx.save();
  ctx.strokeStyle = `rgba(218, 226, 240, ${kidneyAlpha.toFixed(3)})`;
  ctx.lineWidth = 1.0;

  for (const side of [-1, 1] as const) {
    const kx = cx + side * kidneyGap + yawShift * 0.65;
    const kw = sculptureWidth * 0.044;
    const kh = kidneyHeight;
    const topY = sigY + sculptureHeight * 0.06;
    ctx.beginPath();
    ctx.roundRect(
      side === -1 ? kx - kw : kx,
      topY,
      kw,
      kh,
      [6, 6, 8, 8],
    );
    ctx.stroke();
  }
  ctx.restore();

  // 6. Subtle orbital light marker on the outer turntable ring showing current frame angle
  const markerX = cx + Math.cos(orbitAngle - Math.PI * 0.5) * rxBase;
  const markerY = stageY + Math.sin(orbitAngle - Math.PI * 0.5) * ryBase;
  const markerGlow = ctx.createRadialGradient(markerX, markerY, 1, markerX, markerY, 22);
  markerGlow.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
  markerGlow.addColorStop(0.35, 'rgba(130, 180, 255, 0.28)');
  markerGlow.addColorStop(1, 'rgba(28, 105, 212, 0)');
  ctx.fillStyle = markerGlow;
  ctx.beginPath();
  ctx.arc(markerX, markerY, 22, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(markerX, markerY, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // 7. Edge vignette scrim for crisp editorial text legibility at top and bottom
  const topScrim = ctx.createLinearGradient(0, 0, 0, height * 0.34);
  topScrim.addColorStop(0, 'rgba(5, 5, 7, 0.72)');
  topScrim.addColorStop(1, 'rgba(5, 5, 7, 0)');
  ctx.fillStyle = topScrim;
  ctx.fillRect(0, 0, width, height * 0.34);

  const bottomScrim = ctx.createLinearGradient(0, height * 0.62, 0, height);
  bottomScrim.addColorStop(0, 'rgba(5, 5, 7, 0)');
  bottomScrim.addColorStop(1, 'rgba(5, 5, 7, 0.88)');
  ctx.fillStyle = bottomScrim;
  ctx.fillRect(0, height * 0.62, width, height * 0.38);
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}
