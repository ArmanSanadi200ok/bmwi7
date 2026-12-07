import {useState} from 'react';

type AtmosphereId = 'obsidian' | 'silver' | 'sapphire' | 'cashmere';

interface CabinAtmosphere {
  id: AtmosphereId;
  label: string;
  materialNote: string;
  summary: string;
  barGradient: string;
  ambientGlow: string;
  surfaceTint: string;
}

const ATMOSPHERES: readonly CabinAtmosphere[] = [
  {
    id: 'obsidian',
    label: 'Obsidian Calm',
    materialNote: 'Open-pore dark ash · Smoked crystal trim',
    summary:
      'Deep matte surfaces absorb glare while a whisper-thin horizon light line guides the eye smoothly from dashboard to rear door panels.',
    barGradient: 'linear-gradient(90deg, rgba(255,255,255,0.06) 0%, rgba(226,232,240,0.85) 50%, rgba(255,255,255,0.06) 100%)',
    ambientGlow: 'radial-gradient(ellipse 68% 45% at 50% 42%, rgba(203, 213, 225, 0.14), rgba(5, 5, 7, 0))',
    surfaceTint: '#090A0E',
  },
  {
    id: 'silver',
    label: 'Silver Silk',
    materialNote: 'Brushed platinum accents · Wool-cashmere weave',
    summary:
      'Cool architectural luminance brings gallery-like brightness to tactile textiles, accentuating generous legroom and panoramic openness.',
    barGradient: 'linear-gradient(90deg, rgba(200,210,224,0.08) 0%, rgba(248,250,252,0.95) 50%, rgba(200,210,224,0.08) 100%)',
    ambientGlow: 'radial-gradient(ellipse 72% 48% at 50% 42%, rgba(226, 232, 240, 0.20), rgba(5, 5, 7, 0))',
    surfaceTint: '#0C0E13',
  },
  {
    id: 'sapphire',
    label: 'Sapphire Dusk',
    materialNote: 'Faceted interaction bar · Acoustic laminated glass',
    summary:
      'A restrained twilight sapphire glow underscores evening travel, transforming the rear executive compartment into a serene private cinema.',
    barGradient: 'linear-gradient(90deg, rgba(28,105,212,0.08) 0%, rgba(147,197,253,0.92) 50%, rgba(28,105,212,0.08) 100%)',
    ambientGlow: 'radial-gradient(ellipse 70% 48% at 50% 42%, rgba(46, 124, 246, 0.22), rgba(5, 5, 7, 0))',
    surfaceTint: '#070A12',
  },
  {
    id: 'cashmere',
    label: 'Warm Cashmere',
    materialNote: 'Soft-touch aniline grain · Champagne ambient wash',
    summary:
      'Subtle warm-white indirect lighting softens architectural contours, creating a tailored hospitality atmosphere designed for restorative journeys.',
    barGradient: 'linear-gradient(90deg, rgba(234,218,196,0.06) 0%, rgba(245,235,220,0.88) 50%, rgba(234,218,196,0.06) 100%)',
    ambientGlow: 'radial-gradient(ellipse 68% 46% at 50% 42%, rgba(228, 208, 182, 0.16), rgba(5, 5, 7, 0))',
    surfaceTint: '#0C0B0A',
  },
];

interface InteriorGalleryFrame {
  id: string;
  label: string;
  frameLabel: string;
  caption: string;
  imageSrc: string;
  imageAlt: string;
  width: number;
  height: number;
  focalClass: string;
  colSpanClass: string;
}

const INTERIOR_GALLERY_FRAMES: readonly InteriorGalleryFrame[] = [
  {
    id: 'cabin-seating',
    label: 'Architectural Cabin Suite',
    frameLabel: 'Wide Cabin View',
    caption: 'Expansive interior layout uniting quilted seating, dark wood inlays, and integrated rear displays',
    imageSrc: '/assets/aistudio/IMG_20261201_175220_8627f5c0.jpg',
    imageAlt:
      'Wide BMW 7 Series interior cabin view showing quilted light leather seating, center armrest console, dark wood trim, and seatback displays',
    width: 1280,
    height: 853,
    focalClass: 'object-[50%_55%] brightness-[0.90] contrast-[1.04]',
    colSpanClass: 'lg:col-span-7',
  },
  {
    id: 'executive-rear',
    label: 'Executive Rear Lounge',
    frameLabel: 'Frame 199',
    caption: 'Tailored geometric quilting in the rear lounge seating',
    imageSrc: '/sequence/frame_0199.webp',
    imageAlt:
      'Genuine BMW 7 Series and i7 quilted executive rear seating with contoured headrest and natural leather grain',
    width: 1080,
    height: 1920,
    focalClass: 'object-[50%_46%]',
    colSpanClass: 'lg:col-span-5',
  },
];

export function InteriorSection() {
  const [activeId, setActiveId] = useState<AtmosphereId>('obsidian');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const active = ATMOSPHERES.find((item) => item.id === activeId) ?? ATMOSPHERES[0];

  return (
    <section
      id="interior"
      aria-labelledby="interior-heading"
      className="relative scroll-mt-16 border-t border-white/[0.08] bg-[#07080B] py-24 sm:py-32 lg:py-40"
    >
      <div className="mx-auto max-w-[1280px] px-6 sm:px-10 lg:px-16">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-[0.06em] text-[#9299A6]">
            Interior Experience
          </p>
          <h2
            id="interior-heading"
            className="mt-4 font-display text-[clamp(1.85rem,3.4vw,3rem)] font-light leading-[1.12] tracking-[-0.02em] text-[#F5F6F8]"
          >
            A quiet architectural lounge wrapped in light and materiality.
          </h2>
          <p className="mt-5 text-[15px] leading-relaxed text-[#A4AAB6] sm:text-base">
            Every surface inside the 7 Series and i7 concept is curated to calm the senses.
            Physical controls recede into crystalline ambient planes until needed, preserving
            uncluttered horizontal harmony.
          </p>
        </div>

        {/* Genuine Cabin & Executive Rear-Seat Photography Diptych */}
        <div className="mt-12 grid grid-cols-1 gap-6 lg:mt-14 lg:grid-cols-12 lg:gap-8">
          {INTERIOR_GALLERY_FRAMES.map((frame) => {
            const failed = Boolean(failedImages[frame.id]);
            return (
              <figure
                key={frame.id}
                className={`group relative aspect-[4/3] w-full overflow-hidden rounded-sm border border-white/[0.08] bg-[#050507] sm:aspect-[16/10] lg:aspect-auto lg:h-[420px] xl:h-[440px] ${frame.colSpanClass}`}
              >
                {failed ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-[#0E1118] to-[#050507] p-8 text-center">
                    <p className="font-display text-lg font-light text-[#E4E7ED]">{frame.label}</p>
                    <p className="mt-2 text-xs text-[#9299A6]">
                      Interior still unavailable ({frame.imageSrc})
                    </p>
                  </div>
                ) : (
                  <img
                    src={frame.imageSrc}
                    alt={frame.imageAlt}
                    width={frame.width}
                    height={frame.height}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    decoding="async"
                    fetchPriority="low"
                    onError={() =>
                      setFailedImages((prev) => ({...prev, [frame.id]: true}))
                    }
                    className={`absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02] ${frame.focalClass}`}
                  />
                )}

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#050507]/70 via-transparent to-[#050507]/88"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_48%,rgba(5,5,7,0.48)_100%)]"
                />

                <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between gap-4 px-5 py-4 text-xs sm:px-6">
                  <span className="text-[#E4E7ED] whitespace-nowrap">{frame.label}</span>
                  <span className="font-mono tabular-nums text-[#9299A6] whitespace-nowrap">
                    {frame.frameLabel}
                  </span>
                </div>

                <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 border-t border-white/[0.08] px-5 py-3.5 text-xs text-[#C8CDD6] sm:px-6">
                  {frame.caption}
                </figcaption>
              </figure>
            );
          })}
        </div>

        {/* Full-Width Interactive Cabin Light-Bar Atmosphere Chamber */}
        <div
          className="mt-8 overflow-hidden rounded-sm border border-white/[0.08] transition-colors duration-300 lg:mt-10"
          style={{backgroundColor: active.surfaceTint}}
        >
          {/* Ambient Light Choreography Visual */}
          <div className="relative flex min-h-[260px] flex-col justify-between p-6 sm:min-h-[320px] sm:p-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-opacity duration-500"
              style={{background: active.ambientGlow}}
            />

            <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 text-xs text-[#9299A6]">
              <span>Interaction Bar Choreography</span>
              <span className="text-[#C8CDD6]">{active.materialNote}</span>
            </div>

            {/* Sculpted Panoramic Cabin Horizon */}
            <div className="relative z-10 my-10 flex flex-col items-center">
              <div className="w-full max-w-4xl">
                <div className="mb-3 flex justify-between text-[11px] text-[#9299A6]">
                  <span>Driver Cockpit</span>
                  <span>Central Horizon</span>
                  <span>Rear Executive Lounge</span>
                </div>
                <div className="relative h-3 w-full overflow-hidden rounded-xs border border-white/10 bg-black/50">
                  <div
                    className="h-full w-full transition-all duration-300"
                    style={{background: active.barGradient}}
                  />
                </div>
                <div
                  aria-hidden="true"
                  className="mx-auto mt-3 h-px w-4/5 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                />
              </div>
            </div>

            <div className="relative z-10 flex flex-col justify-between gap-6 border-t border-white/[0.08] pt-6 lg:flex-row lg:items-end">
              <div className="max-w-xl">
                <p className="font-display text-xl font-light text-[#F5F6F8]">{active.label}</p>
                <p className="mt-2 text-sm leading-relaxed text-[#A4AAB6]">{active.summary}</p>
              </div>

              {/* Atmosphere Switcher Controls */}
              <div
                role="group"
                aria-label="Select cabin atmosphere"
                className="flex flex-wrap items-center gap-2"
              >
                {ATMOSPHERES.map((mode) => {
                  const isSelected = mode.id === activeId;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setActiveId(mode.id)}
                      className={`min-h-[40px] rounded-xs border px-3.5 py-2 text-xs font-medium transition-colors duration-200 whitespace-nowrap shrink-0 ${
                        isSelected
                          ? 'border-white bg-[#F5F6F8] text-[#050507]'
                          : 'border-white/12 bg-black/30 text-[#B8BEC9] hover:border-white/35 hover:text-white'
                      }`}
                    >
                      {mode.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Three Clean Editorial Material Pillars Separated by Hairlines (No Cards-Within-Cards) */}
        <div className="mt-14 grid grid-cols-1 gap-10 border-t border-white/[0.08] pt-10 md:grid-cols-3 md:gap-12">
          <div>
            <p className="text-xs font-medium text-[#9299A6]">01. Acoustic Sanctuary</p>
            <h3 className="mt-3 font-display text-lg font-medium text-[#F5F6F8]">
              Whisper-quiet cabin isolation
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#A4AAB6]">
              Layered acoustic insulation and flush exterior glazing hush wind and road resonance,
              preserving effortless conversation across both rows.
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-[#9299A6]">02. Executive Seating</p>
            <h3 className="mt-3 font-display text-lg font-medium text-[#F5F6F8]">
              Lounge geometry tailored for repose
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#A4AAB6]">
              Sculpted rear seating combines generous reclining architecture with soft-touch
              natural fabrics and intuitive door-panel touch controls.
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-[#9299A6]">03. Crystalline Craft</p>
            <h3 className="mt-3 font-display text-lg font-medium text-[#F5F6F8]">
              Precision tactile details
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#A4AAB6]">
              Diamond-cut accents and concealed air vents keep the visual field calm while rewarding
              every touchpoint with reassuring mechanical poise.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
