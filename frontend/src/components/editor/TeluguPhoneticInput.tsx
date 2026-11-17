import * as React from 'react';
import { transliterateWordToTelugu, transliterateWordOffline } from '@/utils/teluguTransliterator';
import { TypingMode } from '@/types';
import { cn } from '@/lib/utils';
import { Sparkles } from 'lucide-react';

export interface TeluguPhoneticInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  value: string;
  onChange: (value: string) => void;
  typingMode?: TypingMode;
  error?: string;
}

export const TeluguPhoneticInput = React.forwardRef<
  HTMLInputElement,
  TeluguPhoneticInputProps
>(({ value, onChange, typingMode = 'te', error, className, placeholder, ...props }, ref) => {
  const innerRef = React.useRef<HTMLInputElement | null>(null);
  const [candidates, setCandidates] = React.useState<string[]>([]);
  const [showCandidates, setShowCandidates] = React.useState(false);
  const [activeWordRange, setActiveWordRange] = React.useState<{ start: number; end: number } | null>(null);

  // Combine forwarded ref and innerRef
  React.useImperativeHandle(ref, () => innerRef.current as HTMLInputElement);

  const getCurrentWordBeforeCursor = (text: string, cursorPos: number) => {
    const textBefore = text.slice(0, cursorPos);
    const match = textBefore.match(/([a-zA-Z0-9]+)$/);
    if (!match) return null;
    const word = match[1];
    const start = cursorPos - word.length;
    return { word, start, end: cursorPos };
  };

  const handleKeyDown = async (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (typingMode !== 'te') return;

    const input = innerRef.current;
    if (!input) return;

    // Handle suggestion selection via number keys 1-5 when suggestions are open
    if (showCandidates && candidates.length > 0) {
      if (e.key >= '1' && e.key <= String(Math.min(candidates.length, 5))) {
        e.preventDefault();
        const index = parseInt(e.key, 10) - 1;
        applyCandidate(candidates[index]);
        return;
      }
      if (e.key === 'Escape') {
        setShowCandidates(false);
        return;
      }
    }

    // Intercept Space
    if (e.key === ' ' || e.code === 'Space') {
      const cursor = input.selectionStart || 0;
      const wordInfo = getCurrentWordBeforeCursor(value, cursor);

      if (wordInfo && /[a-zA-Z]/.test(wordInfo.word)) {
        e.preventDefault();
        // Check offline instant translation first
        const offline = transliterateWordOffline(wordInfo.word);
        const topCandidate = offline[0] || wordInfo.word;

        // Replace word before cursor with topCandidate + space
        const before = value.substring(0, wordInfo.start);
        const after = value.substring(wordInfo.end);
        const newValue = before + topCandidate + ' ' + after;
        const newCursor = before.length + topCandidate.length + 1;

        onChange(newValue);
        setShowCandidates(false);

        // Async: fetch more candidates from Google Input Tools if available to offer refinements
        transliterateWordToTelugu(wordInfo.word).then((fetched) => {
          if (fetched.length > 1 && fetched[0] !== topCandidate) {
            // Updated candidates available if user wants to change
            setCandidates(fetched);
            setActiveWordRange({ start: wordInfo.start, end: wordInfo.start + topCandidate.length });
            setShowCandidates(true);
          }
        });

        // Set cursor position after update
        setTimeout(() => {
          if (innerRef.current) {
            innerRef.current.setSelectionRange(newCursor, newCursor);
          }
        }, 0);
      }
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    onChange(newValue);

    if (typingMode === 'te') {
      const cursor = e.target.selectionStart || 0;
      const wordInfo = getCurrentWordBeforeCursor(newValue, cursor);
      if (wordInfo && /[a-zA-Z]/.test(wordInfo.word)) {
        setActiveWordRange({ start: wordInfo.start, end: wordInfo.end });
        const offline = transliterateWordOffline(wordInfo.word);
        setCandidates(offline);
        setShowCandidates(true);

        transliterateWordToTelugu(wordInfo.word).then((fetched) => {
          setCandidates(fetched);
        });
      } else {
        setShowCandidates(false);
      }
    } else {
      setShowCandidates(false);
    }
  };

  const applyCandidate = (candidate: string) => {
    if (!activeWordRange) return;
    const before = value.substring(0, activeWordRange.start);
    const after = value.substring(activeWordRange.end);
    const newValue = before + candidate + (after.startsWith(' ') ? '' : ' ') + after;
    const newCursor = before.length + candidate.length + 1;

    onChange(newValue);
    setShowCandidates(false);

    setTimeout(() => {
      if (innerRef.current) {
        innerRef.current.focus();
        innerRef.current.setSelectionRange(newCursor, newCursor);
      }
    }, 0);
  };

  return (
    <div className="relative w-full">
      <input
        ref={innerRef}
        type="text"
        value={value}
        onChange={handleInput}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className={cn(
          'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
          typingMode === 'te' && 'font-telugu',
          error && 'border-red-500 focus-visible:ring-red-500',
          className
        )}
        {...props}
      />

      {/* Floating Telugu Candidate Pill Bar */}
      {showCandidates && candidates.length > 0 && typingMode === 'te' && (
        <div className="absolute left-0 top-full mt-1.5 z-40 flex flex-wrap items-center gap-1.5 rounded-lg border border-red-200 bg-white p-2 shadow-lg animate-in fade-in-0 zoom-in-95">
          <span className="flex items-center gap-1 text-[11px] font-medium text-red-600 px-1">
            <Sparkles className="h-3 w-3" />
            సూచనలు:
          </span>
          {candidates.slice(0, 5).map((cand, idx) => (
            <button
              key={`${cand}-${idx}`}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                applyCandidate(cand);
              }}
              className="rounded-md bg-red-50 px-2 py-0.5 text-xs font-semibold font-telugu text-red-800 hover:bg-red-600 hover:text-white transition-colors"
            >
              <span className="text-[10px] text-gray-400 mr-1">{idx + 1}.</span>
              {cand}
            </button>
          ))}
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              setShowCandidates(false);
            }}
            className="text-[10px] text-gray-400 hover:text-gray-600 ml-1"
          >
            Esc
          </button>
        </div>
      )}

      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
});

TeluguPhoneticInput.displayName = 'TeluguPhoneticInput';
