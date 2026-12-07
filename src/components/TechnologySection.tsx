import {useState} from 'react';

interface TechPillar {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  description: string;
  detailPoints: readonly [string, string];
}

const TECH_PILLARS: readonly TechPillar[] = [
  {
    id: 'panoramic-interface',
    index: '01.',
    title: 'Panoramic Driver Interface',
    subtitle: 'Seamless curved glass architecture',
    description:
      'A continuous floating glass surface curves subtly toward the driver, presenting navigation, comfort, and vehicle telemetry with calm typographic clarity and minimal glare.',
    detailPoints: [
      'Context-aware layout reduces visual distraction during evening driving.',
      'Unified touch, rotary, and natural voice interaction work interchangeably.',
    ],
  },
  {
    id: 'light-choreography',
    index: '02.',
    title: 'Adaptive Light Choreography',
    subtitle: 'Responsive welcome and ambience',
    description:
      'Exterior signature optics and interior faceted light planes coordinate as a single architectural language, welcoming passengers before doors even open.',
    detailPoints: [
      'Smooth dimming curves mirror natural dusk-to-night transitions.',
      'Subtle visual cues communicate vehicle states without harsh alerts.',
    ],
  },
  {
    id: 'rear-theatre',
    index: '03.',
    title: 'Rear Executive Immersion',
    subtitle: 'Private widescreen sanctuary',
    description:
      'Engineered to integrate cleanly into the headliner when stowed, the rear entertainment architecture transforms long-distance travel into a dedicated cinema and workspace.',
    detailPoints: [
      'Synchronized window shades and cabin lighting establish instant privacy.',
      'Door-integrated touch surfaces place climate and media comfortably within reach.',
    ],
  },
  {
    id: 'serene-propulsion',
    index: '04.',
    title: 'Dual-Architecture Refinement',
    subtitle: '7 Series poise meets i7 electric calm',
    description:
      'Whether conceived around whisper-silent all-electric i7 propulsion or flagship 7 Series refinement, chassis composure and effortless power delivery remain the defining signature.',
    detailPoints: [
      'Composed ride isolation tuned for long-distance grand touring.',
      'Clean exterior aero surfacing reduces visual and acoustic turbulence.',
    ],
  },
];

export function TechnologySection() {
  const [selectedId, setSelectedId] = useState<string>(TECH_PILLARS[0].id);
  const [imageFailed, setImageFailed] = useState(false);
  const selectedPillar = TECH_PILLARS.find((p) => p.id === selectedId) ?? TECH_PILLARS[0];

  return (
    <section
      id="technology"
      aria-labelledby="technology-heading"
      className="relative scroll-mt-16 border-t border-white/[0.08] bg-[#050507] py-24 sm:py-32 lg:py-40"
    >
      <div className="mx-auto max-w-[1280px] px-6 sm:px-10 lg:px-16">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-[0.06em] text-[#9299A6]">
            Technology
          </p>
          <h2
            id="technology-heading"
            className="mt-4 font-display text-[clamp(1.85rem,3.4vw,3rem)] font-light leading-[1.12] tracking-[-0.02em] text-[#F5F6F8]"
          >
            Intelligence felt through effortless calm, never clutter.
          </h2>
        </div>

        <div className="mt-14 grid grid-cols-1 items-stretch gap-10 lg:mt-16 lg:grid-cols-12 lg:gap-12">
          {/* Left: Interactive Numbered Editorial Index */}
          <div className="divide-y divide-white/[0.08] border-y border-white/[0.08] lg:col-span-6">
            {TECH_PILLARS.map((pillar) => {
              const isSelected = pillar.id === selectedId;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedId(pillar.id)}
                  className={`group flex w-full items-start justify-between gap-6 py-6 text-left transition-colors duration-200 ${
                    isSelected ? 'text-[#F5F6F8]' : 'text-[#8F96A4] hover:text-[#DCE1EA]'
                  }`}
                >
                  <div className="flex items-baseline gap-5">
                    <span className="font-mono text-xs tabular-nums text-[#9299A6]">
                      {pillar.index}
                    </span>
                    <div>
                      <p className="font-display text-lg font-normal tracking-tight sm:text-xl">
                        {pillar.title}
                      </p>
                      <p className="mt-1 text-xs text-[#9299A6]">{pillar.subtitle}</p>
                    </div>
                  </div>
                  <span
                    aria-hidden="true"
                    className={`mt-2 h-px w-6 shrink-0 transition-all duration-200 ${
                      isSelected ? 'w-10 bg-[#F5F6F8]' : 'bg-white/20 group-hover:bg-white/50'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Right: Active Technology Architectural Detail Surface */}
          <div className="flex flex-col justify-between rounded-sm border border-white/[0.08] bg-[#0B0C10] p-7 sm:p-10 lg:col-span-6">
            <div>
              <div className="flex items-center justify-between gap-4 text-xs text-[#9299A6]">
                <span className="font-mono tabular-nums">{selectedPillar.index}</span>
                <span className="truncate">{selectedPillar.subtitle}</span>
              </div>

              {/* Genuine BMW Panoramic Display & Infotainment Cockpit Still */}
              <figure className="group relative my-7 aspect-[16/10] w-full overflow-hidden rounded-xs border border-white/[0.08] bg-[#050507] sm:h-60 sm:aspect-auto">
                {imageFailed ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-[#0E1118] to-[#050507] p-6 text-center">
                    <p className="font-display text-base font-light text-[#E4E7ED]">
                      Panoramic Cockpit Interface
                    </p>
                    <p className="mt-1.5 text-xs text-[#9299A6]">
                      Display frame unavailable (/sequence/frame_0261.webp)
                    </p>
                  </div>
                ) : (
                  <img
                    src="/sequence/frame_0261.webp"
                    alt="BMW panoramic horizon display, central navigation infotainment screen, and illuminated cockpit interaction bar"
                    width={1080}
                    height={1920}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    decoding="async"
                    fetchPriority="low"
                    onError={() => setImageFailed(true)}
                    className="absolute inset-0 h-full w-full object-cover object-[50%_70%] transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                  />
                )}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#050507]/65 via-transparent to-[#050507]/80"
                />
                <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between gap-4 border-t border-white/[0.08] px-4 py-2.5 text-[11px] text-[#C8CDD6]">
                  <span className="whitespace-nowrap">Panoramic Cockpit Display</span>
                  <span className="font-mono tabular-nums text-[#9299A6] whitespace-nowrap">
                    Frame 261
                  </span>
                </figcaption>
              </figure>

              <h3 className="font-display text-2xl font-light tracking-tight text-[#F5F6F8]">
                {selectedPillar.title}
              </h3>
              <p className="mt-4 text-[15px] leading-relaxed text-[#A4AAB6]">
                {selectedPillar.description}
              </p>
            </div>

            <div className="mt-8 space-y-3 border-t border-white/[0.08] pt-6">
              {selectedPillar.detailPoints.map((point) => (
                <p key={point} className="text-sm leading-relaxed text-[#C8CDD6]">
                  {point}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
