import {ArrowUpRight} from 'lucide-react';

export interface HighlightsSectionProps {
  onOpenPrivatePreview: () => void;
  onOpenSequenceGuide: () => void;
}

export function HighlightsSection({
  onOpenPrivatePreview,
  onOpenSequenceGuide,
}: HighlightsSectionProps) {
  return (
    <section
      id="highlights"
      aria-labelledby="highlights-heading"
      className="relative scroll-mt-16 border-t border-white/[0.08] bg-[#07080B] py-24 sm:py-32 lg:py-40"
    >
      <div className="mx-auto max-w-[1280px] px-6 sm:px-10 lg:px-16">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.06em] text-[#9299A6]">
              Highlights
            </p>
            <h2
              id="highlights-heading"
              className="mt-4 font-display text-[clamp(1.85rem,3.4vw,3rem)] font-light leading-[1.12] tracking-[-0.02em] text-[#F5F6F8]"
            >
              Defining signatures of the facelift concept.
            </h2>
          </div>

          <p className="max-w-sm text-sm leading-relaxed text-[#9299A6]">
            Four design focal points uniting exterior poise, luminous identity, and serene flagship
            craftsmanship.
          </p>
        </div>

        {/* Asymmetric Editorial Bento Grid */}
        <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Card 1 — Wide */}
          <article className="flex flex-col justify-between rounded-sm border border-white/[0.08] bg-[#0B0C10] p-8 sm:p-10 lg:col-span-7">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#9299A6]">
                <span>01</span>
                <span aria-hidden="true">·</span>
                <span>Exterior Presence</span>
              </div>
              <h3 className="mt-5 font-display text-2xl font-light tracking-tight text-[#F5F6F8] sm:text-3xl">
                Sculpted monolith proportions
              </h3>
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#A4AAB6]">
                Clean surfacing and an upright front fascia refine the flagship silhouette into a
                calm, architectural statement that commands space without excess lines.
              </p>
            </div>
            <div
              aria-hidden="true"
              className="mt-10 h-px w-full bg-gradient-to-r from-white/25 via-white/10 to-transparent"
            />
          </article>

          {/* Card 2 — Narrow */}
          <article className="flex flex-col justify-between rounded-sm border border-white/[0.08] bg-[#090A0E] p-8 sm:p-10 lg:col-span-5">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#9299A6]">
                <span>02</span>
                <span aria-hidden="true">·</span>
                <span>Optics</span>
              </div>
              <h3 className="mt-5 font-display text-2xl font-light tracking-tight text-[#F5F6F8]">
                Illuminated signature
              </h3>
              <p className="mt-4 text-[15px] leading-relaxed text-[#A4AAB6]">
                Precision upper daytime blades pair with delicate contour framing for unmistakable
                recognition at dusk and night.
              </p>
            </div>
            <div
              aria-hidden="true"
              className="mt-10 h-px w-full bg-gradient-to-r from-[#1C69D4]/60 via-white/15 to-transparent"
            />
          </article>

          {/* Card 3 — Narrow */}
          <article className="flex flex-col justify-between rounded-sm border border-white/[0.08] bg-[#090A0E] p-8 sm:p-10 lg:col-span-5">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#9299A6]">
                <span>03</span>
                <span aria-hidden="true">·</span>
                <span>Hospitality</span>
              </div>
              <h3 className="mt-5 font-display text-2xl font-light tracking-tight text-[#F5F6F8]">
                Executive sanctuary
              </h3>
              <p className="mt-4 text-[15px] leading-relaxed text-[#A4AAB6]">
                Acoustic stillness, tactile natural weaves, and coordinated ambient light create a
                restorative private suite in motion.
              </p>
            </div>
            <div
              aria-hidden="true"
              className="mt-10 h-px w-full bg-gradient-to-r from-white/25 via-white/10 to-transparent"
            />
          </article>

          {/* Card 4 — Wide */}
          <article className="flex flex-col justify-between rounded-sm border border-white/[0.08] bg-[#0B0C10] p-8 sm:p-10 lg:col-span-7">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#9299A6]">
                <span>04</span>
                <span aria-hidden="true">·</span>
                <span>Flagship Dual Identity</span>
              </div>
              <h3 className="mt-5 font-display text-2xl font-light tracking-tight text-[#F5F6F8] sm:text-3xl">
                One cohesive vision for 7 Series and i7
              </h3>
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#A4AAB6]">
                Shared design discipline unites both flagship silhouettes—balancing timeless luxury
                proportion with forward-looking electric serenity.
              </p>
            </div>
            <div
              aria-hidden="true"
              className="mt-10 h-px w-full bg-gradient-to-r from-white/25 via-[#1C69D4]/40 to-transparent"
            />
          </article>
        </div>

        {/* Quiet Editorial Action Band */}
        <div className="mt-16 flex flex-col items-start justify-between gap-8 border-t border-white/[0.08] pt-12 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <h3 className="font-display text-2xl font-light tracking-tight text-[#F5F6F8]">
              Experience the concept study in full motion.
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#A4AAB6]">
              Register for private visual updates or review the 439-frame WebP integration guide for
              the hero scroll sequence.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={onOpenPrivatePreview}
              className="inline-flex min-h-[44px] items-center justify-center rounded-sm bg-[#F5F6F8] px-6 py-2.5 text-sm font-medium text-[#050507] transition-colors duration-200 hover:bg-white whitespace-nowrap shrink-0"
            >
              Request Private Preview
            </button>

            <button
              type="button"
              onClick={onOpenSequenceGuide}
              className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-[#C8CDD6] transition-colors duration-200 hover:text-white whitespace-nowrap shrink-0"
            >
              <span>Sequence Asset Guide</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
