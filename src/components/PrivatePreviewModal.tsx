import {type FormEvent, useEffect, useState} from 'react';
import {Check, X} from 'lucide-react';

export interface PrivatePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type FocusOption = 'BMW 7 Series Concept' | 'BMW i7 Concept' | 'Both Flagship Concepts';

const FOCUS_OPTIONS: readonly FocusOption[] = [
  'BMW 7 Series Concept',
  'BMW i7 Concept',
  'Both Flagship Concepts',
];

export function PrivatePreviewModal({isOpen, onClose}: PrivatePreviewModalProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [focus, setFocus] = useState<FocusOption>('Both Flagship Concepts');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2) {
      setError('Please enter your full name.');
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    setError(null);
    setSubmitted(true);
  };

  const handleResetAndClose = () => {
    setSubmitted(false);
    setFullName('');
    setEmail('');
    setFocus('Both Flagship Concepts');
    setError(null);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="private-preview-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4 py-6 backdrop-blur-sm"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="relative w-full max-w-lg rounded-sm border border-white/12 bg-[#0B0C10] p-6 sm:p-9">
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-5">
          <div>
            <p className="text-xs font-medium tracking-[0.06em] text-[#9299A6]">
              Concept Showcase Updates
            </p>
            <h2
              id="private-preview-title"
              className="mt-2 font-display text-2xl font-light tracking-tight text-[#F5F6F8]"
            >
              Request Private Preview
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Private Preview dialog"
            className="inline-flex h-10 w-10 items-center justify-center rounded-sm text-[#A4AAB6] transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {submitted ? (
          <div className="py-8">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-sm border border-white/20 bg-white/[0.06]">
              <Check className="h-5 w-5 text-[#F5F6F8]" aria-hidden="true" />
            </div>
            <h3 className="mt-5 font-display text-xl font-light text-[#F5F6F8]">
              Preview invitation registered
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#A4AAB6]">
              Thank you, {fullName.trim()}. Your interest in the {focus} design study has been
              recorded for {email.trim()}.
            </p>
            <button
              type="button"
              onClick={handleResetAndClose}
              className="mt-7 inline-flex min-h-[44px] items-center justify-center rounded-sm bg-[#F5F6F8] px-6 py-2.5 text-sm font-medium text-[#050507] transition-colors hover:bg-white"
            >
              Return to Showcase
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
            <p className="text-sm leading-relaxed text-[#A4AAB6]">
              Receive design-study releases and full visual gallery updates for the BMW 7 Series
              and i7 facelift concept.
            </p>

            <div>
              <label
                htmlFor="preview-full-name"
                className="block text-xs font-medium text-[#C8CDD6]"
              >
                Full Name
              </label>
              <input
                id="preview-full-name"
                name="fullName"
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(event) => {
                  setFullName(event.target.value);
                  if (error) setError(null);
                }}
                placeholder="Elena Vance"
                className="mt-2 min-h-[44px] w-full rounded-sm border border-white/15 bg-[#050507] px-3.5 py-2.5 text-sm text-[#F5F6F8] placeholder:text-[#6B7280] focus:border-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="preview-email"
                className="block text-xs font-medium text-[#C8CDD6]"
              >
                Email Address
              </label>
              <input
                id="preview-email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  if (error) setError(null);
                }}
                placeholder="elena@studio.example"
                className="mt-2 min-h-[44px] w-full rounded-sm border border-white/15 bg-[#050507] px-3.5 py-2.5 text-sm text-[#F5F6F8] placeholder:text-[#6B7280] focus:border-white focus:outline-none"
              />
            </div>

            <fieldset>
              <legend className="text-xs font-medium text-[#C8CDD6]">Design Study Focus</legend>
              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {FOCUS_OPTIONS.map((option) => {
                  const selected = focus === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setFocus(option)}
                      aria-pressed={selected}
                      className={`min-h-[42px] rounded-sm border px-3 py-2 text-left text-xs font-medium transition-colors ${
                        selected
                          ? 'border-white bg-white/[0.10] text-[#F5F6F8]'
                          : 'border-white/12 bg-[#050507] text-[#A4AAB6] hover:border-white/30 hover:text-[#E4E7ED]'
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {error && (
              <p role="alert" className="text-xs font-medium text-[#F87171]">
                {error}
              </p>
            )}

            <div className="flex items-center justify-end gap-3 border-t border-white/[0.08] pt-5">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex min-h-[42px] items-center justify-center rounded-sm px-4 py-2 text-sm text-[#A4AAB6] transition-colors hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex min-h-[42px] items-center justify-center rounded-sm bg-[#F5F6F8] px-6 py-2 text-sm font-medium text-[#050507] transition-colors hover:bg-white whitespace-nowrap shrink-0"
              >
                Register Interest
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
