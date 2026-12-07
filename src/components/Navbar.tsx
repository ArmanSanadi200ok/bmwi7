import {useEffect, useRef, useState} from 'react';
import {Menu, X} from 'lucide-react';

export interface NavbarProps {
  onOpenPrivatePreview: () => void;
}

const NAV_LINKS = [
  {label: 'Exterior', href: '#exterior'},
  {label: 'Interior', href: '#interior'},
  {label: 'Technology', href: '#technology'},
  {label: 'Highlights', href: '#highlights'},
] as const;

export function Navbar({onOpenPrivatePreview}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const scrolledRef = useRef(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 36;
      if (next !== scrolledRef.current) {
        scrolledRef.current = next;
        setScrolled(next);
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        scrolled || mobileMenuOpen
          ? 'border-b border-white/[0.08] bg-[#050507]/88 backdrop-blur-md'
          : 'border-b border-transparent bg-gradient-to-b from-[#050507]/75 to-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-6 sm:px-10 lg:px-16">
        {/* Zone 1: Single-line BMW brand mark */}
        <a
          href="#top"
          className="inline-flex items-center gap-3 font-display text-[15px] font-medium tracking-[0.04em] text-[#F5F6F8] transition-opacity duration-200 hover:opacity-85 whitespace-nowrap shrink-0"
        >
          <BmwRoundelMark />
          <span>BMW 7 / i7</span>
        </a>

        {/* Zone 2: 4 concise single-line text links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-8 md:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative py-1 text-sm font-normal text-[#B8BEC9] transition-colors duration-200 hover:text-white after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:scale-x-0 after:bg-white after:transition-transform after:duration-200 hover:after:scale-x-100 whitespace-nowrap shrink-0"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action + mobile menu button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenPrivatePreview}
            className="hidden min-h-[40px] items-center justify-center rounded-sm border border-white/25 bg-white/[0.04] px-4 py-2 text-xs font-medium tracking-[0.04em] text-[#F5F6F8] transition-colors duration-200 hover:border-white hover:bg-white hover:text-[#050507] md:inline-flex whitespace-nowrap shrink-0"
          >
            Private Preview
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation-drawer"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-sm text-[#F5F6F8] transition-colors hover:bg-white/10 md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          id="mobile-navigation-drawer"
          aria-label="Mobile navigation"
          className="border-t border-white/[0.08] bg-[#050507]/98 px-6 pt-4 pb-6 md:hidden"
        >
          <div className="flex flex-col divide-y divide-white/[0.06]">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[48px] items-center text-base font-light text-[#E4E7ED] transition-colors hover:text-white"
              >
                {link.label}
              </a>
            ))}
          </div>
          <div className="mt-5">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenPrivatePreview();
              }}
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-sm bg-[#F5F6F8] px-5 py-2.5 text-sm font-medium text-[#050507] transition-colors hover:bg-white"
            >
              Private Preview
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}

function BmwRoundelMark() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle cx="12" cy="12" r="11" stroke="#C8CDD6" strokeWidth="1.2" />
      <circle cx="12" cy="12" r="7.5" stroke="#8C94A3" strokeWidth="0.9" />
      <path d="M12 4.5 A7.5 7.5 0 0 1 19.5 12 L12 12 Z" fill="#F5F6F8" fillOpacity="0.92" />
      <path d="M4.5 12 A7.5 7.5 0 0 1 12 4.5 L12 12 Z" fill="#1C69D4" />
      <path d="M12 19.5 A7.5 7.5 0 0 1 4.5 12 L12 12 Z" fill="#F5F6F8" fillOpacity="0.92" />
      <path d="M19.5 12 A7.5 7.5 0 0 1 12 19.5 L12 12 Z" fill="#1C69D4" />
    </svg>
  );
}
