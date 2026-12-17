import {Check, Copy} from 'lucide-react';
import {useState} from 'react';
import {generateCompleteMarkdownNotes} from '../data/kmpNotesData';

export function TopBar() {
  const [copied, setCopied] = useState(false);

  const handleCopyAll = async () => {
    try {
      await navigator.clipboard.writeText(generateCompleteMarkdownNotes());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback if clipboard API is unavailable
      setCopied(false);
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-slate-50/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-3.5">
        <a
          href="#overview"
          className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-700"
        >
          KMP Field Guide
        </a>

        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          <a
            href="#overview"
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
          >
            Overview
          </a>
          <a
            href="#architecture"
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
          >
            Architecture
          </a>
          <a
            href="#notes"
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
          >
            Core Notes
          </a>
          <a
            href="#comparison"
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
          >
            SQLDelight vs Room
          </a>
          <a
            href="#roadmap"
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
          >
            Roadmap 2027
          </a>
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={handleCopyAll}
            className="inline-flex items-center gap-2 rounded-lg bg-violet-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-violet-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Notes Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy Full Notes</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
