import * as React from 'react';
import { transliterateWordToTelugu, transliterateWordOffline } from '@/utils/teluguTransliterator';
import { TypingMode } from '@/types';
import { cn } from '@/lib/utils';
import { Sparkles } from 'lucide-react';

export interface TeluguPhoneticTextareaProps
  extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'onChange'> {
  value: string;
  onChange: (value: string) => void;
  typingMode?: TypingMode;
  error?: string;
}

export const TeluguPhoneticTextarea = React.forwardRef<
  HTMLTextAreaElement,
  TeluguPhoneticTextareaProps
>(({ value, onChange, typingMode = 'te', error, className, placeholder, rows = 3, ...props }, ref) => {
  const innerRef = React.useRef<HTMLTextAreaElement | null>(null);
  const [candidates, setCandidates] = React.useState<string[]>([]);
  const [showCandidates, setShowCandidates] = React.useState(false);
  const [activeWordRange, setActiveWordRange] = React.useState<{ start: number; end: number } | null>(null);

  React.useImperativeHandle(ref, () => innerRef.current as HTMLTextAreaElement);

  const getCurrentWordBeforeCursor = (text: string, cursorPos: number) => {
    const textBefore = text.slice(0, cursorPos);
    const match = textBefore.match(/([a-zA-Z0-9]+)$/);
    if (!match) return null;
    const word = match[1];
    const start = cursorPos - word.length;
    return { word, start, end: cursorPos };
  };

  const handleKeyDown = async (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (typingMode !== 'te') return;

    const textarea = innerRef.current;
    if (!textarea) return;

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

    if (e.key === ' ' || e.code === 'Space') {
      const cursor = textarea.selectionStart || 0;
      const wordInfo = getCurrentWordBeforeCursor(value, cursor);

      if (wordInfo && /[a-zA-Z]/.test(wordInfo.word)) {
        e.preventDefault();
        const offline = transliterateWordOffline(wordInfo.word);
        const topCandidate = offline[0] || wordInfo.word;

        const before = value.substring(0, wordInfo.start);
        const after = value.substring(wordInfo.end);
        const newValue = before + topCandidate + ' ' + after;
        const newCursor = before.length + topCandidate.length + 1;

        onChange(newValue);
        setShowCandidates(false);

        transliterateWordToTelugu(wordInfo.word).then((fetched) => {
          if (fetched.length > 1 && fetched[0] !== topCandidate) {
            setCandidates(fetched);
            setActiveWordRange({ start: wordInfo.start, end: wordInfo.start + topCandidate.length });
            setShowCandidates(true);
          }
        });

        setTimeout(() => {
          if (innerRef.current) {
            innerRef.current.setSelectionRange(newCursor, newCursor);
          }
        }, 0);
      }
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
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
      <textarea
        ref={innerRef}
        rows={rows}
        value={value}
        onChange={handleInput}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className={cn(
          'flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
          typingMode === 'te' && 'font-telugu leading-relaxed',
          error && 'border-red-500 focus-visible:ring-red-500',
          className
        )}
        {...props}
      />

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

TeluguPhoneticTextarea.displayName = 'TeluguPhoneticTextarea';
