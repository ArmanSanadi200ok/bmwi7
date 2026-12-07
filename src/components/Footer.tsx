export interface FooterProps {
  onOpenSequenceGuide: () => void;
  onOpenPrivatePreview: () => void;
}

export function Footer({onOpenSequenceGuide, onOpenPrivatePreview}: FooterProps) {
  return (
    <footer className="border-t border-white/[0.08] bg-[#050507] py-16 sm:py-20">
      <div className="mx-auto max-w-[1280px] px-6 sm:px-10 lg:px-16">
        <div className="flex flex-col justify-between gap-12 lg:flex-row lg:items-start">
          {/* Brand & Concept Note */}
          <div className="max-w-md">
            <a
              href="#top"
              className="font-display text-base font-medium tracking-[0.04em] text-[#F5F6F8]"
            >
              BMW 7 Series / i7 Concept
            </a>
            <p className="mt-3 text-sm leading-relaxed text-[#9299A6]">
              An independent visual design showcase prepared for a 439-frame scroll-driven WebP
              sequence. No official specifications, performance figures, or pricing are depicted.
            </p>
          </div>

          {/* Quiet Navigation Mirror */}
          <div className="flex flex-wrap gap-12 sm:gap-16">
            <div>
              <p className="text-xs font-medium text-[#C8CDD6]">Sections</p>
              <ul className="mt-4 space-y-2.5 text-sm text-[#9299A6]">
                <li>
                  <a href="#top" className="transition-colors hover:text-white">
                    Hero Sequence
                  </a>
                </li>
                <li>
                  <a href="#exterior" className="transition-colors hover:text-white">
                    Exterior Design
                  </a>
                </li>
                <li>
                  <a href="#interior" className="transition-colors hover:text-white">
                    Interior Experience
                  </a>
                </li>
                <li>
                  <a href="#technology" className="transition-colors hover:text-white">
                    Technology
                  </a>
                </li>
                <li>
                  <a href="#highlights" className="transition-colors hover:text-white">
                    Highlights
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-xs font-medium text-[#C8CDD6]">Showcase</p>
              <ul className="mt-4 space-y-2.5 text-sm text-[#9299A6]">
                <li>
                  <button
                    type="button"
                    onClick={onOpenPrivatePreview}
                    className="transition-colors hover:text-white"
                  >
                    Private Preview
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenSequenceGuide}
                    className="transition-colors hover:text-white"
                  >
                    Sequence Asset Guide
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Subtle Premium Attribution & Showcase Colophon */}
        <div className="mt-14 flex flex-col justify-between gap-5 border-t border-white/[0.08] pt-8 text-xs text-[#9299A6] md:flex-row md:items-center">
          <div className="flex flex-col gap-1.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-3 sm:gap-y-1">
            <p>
              A creative showcase by{' '}
              <a
                href="https://devloryx.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#E4E7ED] underline decoration-white/25 underline-offset-4 transition-colors duration-200 hover:text-white hover:decoration-white/75"
              >
                Devloryx Technologies
              </a>
            </p>
            <span aria-hidden="true" className="hidden text-white/25 sm:inline">
              ·
            </span>
            <p>
              Designed &amp; developed by{' '}
              <a
                href="https://www.linkedin.com/in/armansanadi/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#E4E7ED] underline decoration-white/25 underline-offset-4 transition-colors duration-200 hover:text-white hover:decoration-white/75"
              >
                Arman Sanadi
              </a>
            </p>
          </div>

          <p className="text-[#8E95A3] whitespace-nowrap">
            BMW 7 Series / i7 Facelift Concept Showcase
          </p>
        </div>
      </div>
    </footer>
  );
}
