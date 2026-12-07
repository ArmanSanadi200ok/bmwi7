# Adding the 439-Frame WebP Scroll Sequence

The hero section uses the reusable `<ScrollSequence />` Canvas component (`src/components/ScrollSequence.tsx`), engineered specifically for a 439-frame WebP image sequence.

## 1. Export & Naming Convention

Export your rendered sequence as **439 WebP frames** using 4-digit zero-padded filenames:

```text
public/sequence/frame_0001.webp
public/sequence/frame_0002.webp
...
public/sequence/frame_0439.webp
```

Recommended encoding settings for smooth desktop and mobile scrubbing:
- **Resolution**: `1920x1080` (16:9) or `2560x1440`
- **Format**: Lossy WebP at quality `78–85`
- **Target size**: ~60–140 KB per frame

## 2. Automatic Detection (Zero Code Changes Needed)

1. Copy all 439 `.webp` files into `/public/sequence/`.
2. Restart the dev server (`npm run dev`) or rebuild (`npm run build`).
3. Vite serves files in `/public/sequence/` at `/sequence/frame_0001.webp` through `/sequence/frame_0439.webp`.
4. The `sequence-status-detector` plugin in `vite.config.ts` automatically detects your WebP frames and switches `<ScrollSequence />` from the temporary studio placeholder to live progressive WebP rendering.

## 3. Performance & Playback Guarantees

- **Strict Scroll Scrubbing**: Moves forward on scroll down, reverses on scroll up, freezes instantaneously when scrolling stops, and never autoplays.
- **Progressive Preloading**: Never loads all 439 images simultaneously. Maintains a directional sliding window (16 frames ahead in scroll direction, 6 behind) plus coarse anchor keyframes, capped at 6 concurrent downloads.
- **Bounded Memory Cache**: Evicts distant frames using LRU eviction (default cap: 110 decoded images) to stay smooth on mobile browsers.
- **Zero Blank Frames**: If the visitor scrubs faster than network decode, the nearest already-loaded frame stays visible until the exact frame finishes decoding.

## 4. Customizing `<ScrollSequence />`

```tsx
<ScrollSequence
  totalFrames={439}
  basePath="/sequence"
  framePrefix="frame_"
  frameExtension="webp"
  padLength={4}
  fitMode="adaptive" // 'cover' | 'contain' | 'adaptive'
  runwayHeightClass="h-[520vh]"
  framesAvailable={true}
/>
```
