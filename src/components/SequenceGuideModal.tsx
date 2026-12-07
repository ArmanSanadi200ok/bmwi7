import {useEffect, useState} from 'react';
import {Check, Copy, X} from 'lucide-react';

export interface SequenceGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  detectedCount: number;
  totalFrames: number;
}

const EXPECTED_PATH_EXAMPLE = '/public/sequence/frame_0001.webp';

export function SequenceGuideModal({
  isOpen,
  onClose,
  detectedCount,
  totalFrames,
}: SequenceGuideModalProps) {
  const [copied, setCopied] = useState(false);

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

  const handleCopyPath = async () => {
    try {
      await navigator.clipboard.writeText(EXPECTED_PATH_EXAMPLE);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sequence-guide-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4 py-6 backdrop-blur-sm"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-sm border border-white/12 bg-[#0B0C10] p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-4">
          <div>
            <p className="text-xs font-medium tracking-[0.06em] text-[#9299A6]">
              ScrollSequence Asset Integration
            </p>
            <h2
              id="sequence-guide-title"
              className="mt-1.5 font-display text-2xl font-light tracking-tight text-[#F5F6F8]"
            >
              Adding the 439-Frame WebP Sequence
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Sequence Asset Guide"
            className="inline-flex h-10 w-10 items-center justify-center rounded-sm text-[#A4AAB6] transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4 text-sm leading-relaxed text-[#B8BEC9]">
          <p>
            The hero canvas is configured for{' '}
            <span className="font-mono text-[#F5F6F8] tabular-nums">{totalFrames}</span> WebP
            frames. Until the frames are added, the canvas runs the scroll-driven architectural
            studio placeholder without issuing missing-asset requests.
          </p>

          <div className="rounded-sm border border-white/[0.08] bg-[#050507] p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-medium text-[#9299A6]">
                Expected asset path
              </span>
              <button
                type="button"
                onClick={handleCopyPath}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-sm border border-white/15 px-3 py-1 text-xs font-medium text-[#E4E7ED] transition-colors hover:border-white/40 hover:text-white whitespace-nowrap shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#F5F6F8]" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-[#A4AAB6]" aria-hidden="true" />
                    <span>Copy Path</span>
                  </>
                )}
              </button>
            </div>

            <pre className="mt-2.5 overflow-x-auto font-mono text-xs leading-5 text-[#E4E7ED]">
{`/public/sequence/frame_0001.webp
/public/sequence/frame_0002.webp
...
/public/sequence/frame_0439.webp`}
            </pre>
          </div>

          <ol className="space-y-3.5">
            <li className="border-t border-white/[0.06] pt-3.5">
              <p className="font-medium text-[#F5F6F8]">
                01. Export 439 zero-padded WebP frames
              </p>
              <p className="mt-1 text-[#A4AAB6]">
                Render your concept sequence as 16:9 WebP frames named{' '}
                <code className="font-mono text-xs text-[#E4E7ED]">frame_0001.webp</code> through{' '}
                <code className="font-mono text-xs text-[#E4E7ED]">frame_0439.webp</code>. Lossy
                WebP quality 78–85 keeps per-frame decode fast on mobile networks.
              </p>
            </li>
            <li className="border-t border-white/[0.06] pt-3.5">
              <p className="font-medium text-[#F5F6F8]">
                02. Place files in the public sequence directory
              </p>
              <p className="mt-1 text-[#A4AAB6]">
                Drop all frames into{' '}
                <code className="font-mono text-xs text-[#E4E7ED]">/public/sequence/</code> and
                restart the dev server or run{' '}
                <code className="font-mono text-xs text-[#E4E7ED]">npm run build</code>. The build
                automatically detects the frames ({detectedCount} currently detected) and activates
                live WebP rendering with zero code changes.
              </p>
            </li>
            <li className="border-t border-white/[0.06] pt-3.5">
              <p className="font-medium text-[#F5F6F8]">
                03. Progressive loading and memory control
              </p>
              <p className="mt-1 text-[#A4AAB6]">
                The component never fetches all 439 frames at once. It maintains a directional
                sliding preload window (16 frames ahead, 6 behind), coarse anchor keyframes, a 6-way
                concurrency cap, and LRU memory eviction so scrubbing remains fluid on desktop and
                mobile.
              </p>
            </li>
          </ol>
        </div>

        <div className="mt-6 flex justify-end border-t border-white/[0.08] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[42px] items-center justify-center rounded-sm bg-[#F5F6F8] px-6 py-2 text-sm font-medium text-[#050507] transition-colors hover:bg-white"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
