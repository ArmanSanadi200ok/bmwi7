import {useEffect, useState} from 'react';

type ExteriorStudyId = 'front' | 'profile' | 'rear';

interface ExteriorStudy {
  id: ExteriorStudyId;
  tabLabel: string;
  eyebrow: string;
  title: string;
  description: string;
  notes: readonly [string, string];
  imageSrc: string;
  imageAlt: string;
  width: number;
  height: number;
  frameLabel: string;
  focalClass: string;
}

const EXTERIOR_STUDIES: readonly ExteriorStudy[] = [
  {
    id: 'front',
    tabLabel: 'Front Architecture',
    eyebrow: '01. Illuminated Identity',
    title: 'Split light precision meets an upright monolithic stance.',
    description:
      'Slim upper crystal-inspired light blades establish an unmistakable horizontal gaze, framing a disciplined vertical grille contour with restrained edge illumination rather than excess ornament.',
    notes: [
      'Recessed lower light modules preserve visual calm across the front apron.',
      'Crisp chamfered hood planes guide studio highlights smoothly toward the grille perimeter.',
    ],
    imageSrc: '/sequence/frame_0060.webp',
    imageAlt:
      'BMW 7 Series and i7 front architecture showing illuminated kidney grille contour and split upper headlights',
    width: 1080,
    height: 1920,
    frameLabel: 'Frame 060',
    focalClass: 'object-[50%_50%]',
  },
  {
    id: 'profile',
    tabLabel: 'Monolithic Profile',
    eyebrow: '02. Surfacing & Proportion',
    title: 'Long-wheelbase authority expressed through a single shoulder line.',
    description:
      'Two-tone exterior surfacing, crisp shoulder tension, and planted multi-spoke wheel arches reduce visual noise to a continuous architectural horizon that reads with composure from every angle.',
    notes: [
      'Two-tone upper and lower body separation emphasizes length and poised flagship stance.',
      'Flush surfacing and sculpted lower sill proportions visually lighten the vehicle volume.',
    ],
    imageSrc: '/assets/aistudio/IMG_66e5d722-de00-4517-ae01-3512bd46aac9_49f80bf8.webp',
    imageAlt:
      'BMW 7 Series and i7 complete front-to-rear driver-side profile showing two-tone finish, flush door handles, and multi-spoke alloy wheels',
    width: 2560,
    height: 1922,
    frameLabel: 'Studio Profile View',
    focalClass: 'object-[50%_54%] brightness-[0.92] contrast-[1.03]',
  },
  {
    id: 'rear',
    tabLabel: 'Sculpted Rear',
    eyebrow: '03. Tailored Conclusion',
    title: 'Horizontal tension resolved in razor-thin rear optics.',
    description:
      'The rear deck settles into broad, planted shoulders underscored by slim dual-bar light signatures. Every crease serves proportion and aerodynamic clarity.',
    notes: [
      'Wide horizontal light graphic accentuates stance after dusk.',
      'Minimalist decklid geometry leaves uninterrupted space for reflection and shadow.',
    ],
    imageSrc: '/assets/aistudio/IMG_20261129_180337_5f2a93b4.jpg',
    imageAlt:
      'BMW 7 Series studio rear three-quarter view showing two-tone finish, horizontal illuminated dual-bar taillights, and sculpted decklid',
    width: 720,
    height: 547,
    frameLabel: 'Studio Rear View',
    focalClass: 'object-[50%_52%]',
  },
];

// Persistent cache for the 3 static exterior tab images so assets are preloaded and decoded once.
const EXTERIOR_IMAGE_CACHE = new Map<string, HTMLImageElement>();

export function ExteriorSection() {
  const [activeId, setActiveId] = useState<ExteriorStudyId>('front');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const activeStudy = EXTERIOR_STUDIES.find((item) => item.id === activeId) ?? EXTERIOR_STUDIES[0];
  const imageFailed = Boolean(failedImages[activeStudy.id]);

  // Preload and asynchronously decode the 3 static exterior images early for immediate tab switching
  useEffect(() => {
    for (const study of EXTERIOR_STUDIES) {
      if (EXTERIOR_IMAGE_CACHE.has(study.imageSrc)) continue;
      const img = new Image();
      img.decoding = 'async';
      img.src = study.imageSrc;
      EXTERIOR_IMAGE_CACHE.set(study.imageSrc, img);
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {
          // Handled gracefully by the rendered <img> onError handler if missing
        });
      }
    }
  }, []);

  return (
    <section
      id="exterior"
      aria-labelledby="exterior-heading"
      className="relative scroll-mt-16 border-t border-white/[0.08] bg-[#050507] py-24 sm:py-32 lg:py-36"
    >
      <div className="mx-auto max-w-[1280px] px-6 sm:px-10 lg:px-16">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.06em] text-[#9299A6]">
              Exterior Design
            </p>
            <h2
              id="exterior-heading"
              className="mt-4 font-display text-[clamp(1.85rem,3.4vw,3rem)] font-light leading-[1.12] tracking-[-0.02em] text-[#F5F6F8]"
            >
              Architectural clarity sculpted in shadow and silver.
            </h2>
          </div>

          {/* Interactive Perspective Selector */}
          <div
            role="tablist"
            aria-label="Exterior design studies"
            className="inline-flex w-full flex-wrap items-center gap-1 rounded-sm border border-white/[0.08] bg-[#0B0C10] p-1 sm:w-auto"
          >
            {EXTERIOR_STUDIES.map((study) => {
              const isSelected = study.id === activeId;
              return (
                <button
                  key={study.id}
                  role="tab"
                  type="button"
                  aria-selected={isSelected}
                  aria-controls={`exterior-panel-${study.id}`}
                  id={`exterior-tab-${study.id}`}
                  onClick={() => setActiveId(study.id)}
                  className={`min-h-[40px] flex-1 rounded-xs px-4 py-2 text-xs font-medium transition-colors duration-200 sm:flex-none whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'bg-[#F5F6F8] text-[#050507]'
                      : 'text-[#A4AAB6] hover:text-[#F5F6F8]'
                  }`}
                >
                  {study.tabLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Asymmetric 2-Column Editorial Split */}
        <div
          role="tabpanel"
          id={`exterior-panel-${activeStudy.id}`}
          aria-labelledby={`exterior-tab-${activeStudy.id}`}
          className="mt-12 grid grid-cols-1 items-stretch gap-8 lg:mt-14 lg:grid-cols-12 lg:gap-10"
        >
          {/* Left: Curated Real Sequence Stills with Preloaded Cached Layering & Fixed Aspect Box */}
          <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-sm border border-white/[0.08] bg-[#06070A] sm:aspect-[16/10] lg:col-span-7 lg:aspect-auto lg:h-[500px] xl:h-[520px]">
            {imageFailed ? (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-gradient-to-b from-[#0E1118] to-[#050507] p-8 text-center">
                <p className="font-display text-lg font-light text-[#E4E7ED]">
                  {activeStudy.tabLabel}
                </p>
                <p className="mt-2 text-xs text-[#9299A6]">
                  Sequence still unavailable ({activeStudy.imageSrc})
                </p>
              </div>
            ) : null}

            {EXTERIOR_STUDIES.map((study) => {
              const isCurrent = study.id === activeStudy.id;
              if (failedImages[study.id]) return null;
              return (
                <img
                  key={study.id}
                  src={study.imageSrc}
                  alt={study.imageAlt}
                  width={study.width}
                  height={study.height}
                  referrerPolicy="no-referrer"
                  loading="eager"
                  decoding="async"
                  aria-hidden={!isCurrent}
                  onError={() =>
                    setFailedImages((prev) => ({...prev, [study.id]: true}))
                  }
                  className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-200 ease-out group-hover:scale-[1.02] ${study.focalClass} ${
                    isCurrent ? 'z-10 opacity-100' : 'pointer-events-none z-0 opacity-0'
                  }`}
                />
              );
            })}

            {/* Measured Cinematic Dark Scrims for Luxury Contrast & Chrome Legibility */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-b from-[#050507]/75 via-transparent to-[#050507]/85"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(5,5,7,0.52)_100%)]"
            />

            {/* Top Editorial Metadata Overlay */}
            <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between gap-4 px-5 py-4 text-xs sm:px-7 sm:py-5">
              <span className="text-[#C8CDD6] whitespace-nowrap">{activeStudy.tabLabel}</span>
              <span className="font-mono tabular-nums text-[#9299A6] whitespace-nowrap">
                {activeStudy.frameLabel}
              </span>
            </div>

            {/* Bottom Editorial Caption Bar */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-white/[0.08] px-5 py-3.5 text-xs sm:px-7 sm:py-4">
              <span className="text-[#C8CDD6] whitespace-nowrap">BMW 7 Series · BMW i7 Concept</span>
              <span className="hidden text-[#9299A6] whitespace-nowrap sm:inline">
                {activeStudy.eyebrow}
              </span>
            </div>
          </div>

          {/* Right: Editorial Narrative */}
          <div className="flex flex-col justify-between rounded-sm border border-white/[0.08] bg-[#0B0C10] p-7 sm:p-10 lg:col-span-5">
            <div>
              <p className="text-xs font-medium tracking-[0.06em] text-[#9299A6]">
                {activeStudy.eyebrow}
              </p>
              <h3 className="mt-4 font-display text-2xl font-light leading-snug tracking-[-0.015em] text-[#F5F6F8] sm:text-[1.75rem]">
                {activeStudy.title}
              </h3>
              <p className="mt-5 text-[15px] leading-relaxed text-[#A4AAB6]">
                {activeStudy.description}
              </p>
            </div>

            <div className="mt-10 space-y-4 border-t border-white/[0.08] pt-6">
              {activeStudy.notes.map((note, idx) => (
                <div key={note} className="flex items-start gap-4">
                  <span className="mt-0.5 font-mono text-xs tabular-nums text-[#9299A6]">
                    0{idx + 1}
                  </span>
                  <p className="text-sm leading-relaxed text-[#C8CDD6]">{note}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
