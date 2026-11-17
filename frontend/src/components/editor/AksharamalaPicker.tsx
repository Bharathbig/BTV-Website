import * as React from 'react';
import { AKSHARAMALA } from '@/utils/teluguTransliterator';
import { Button } from '@/components/ui/button';
import { Keyboard, X } from 'lucide-react';

interface AksharamalaPickerProps {
  onSelectChar: (char: string) => void;
  className?: string;
}

export const AksharamalaPicker: React.FC<AksharamalaPickerProps> = ({
  onSelectChar,
  className,
}) => {
  const [isOpen, setIsOpen] = React.useState(false);
  const [tab, setTab] = React.useState<'achulu' | 'hallulu' | 'gunintalu' | 'numbers'>('hallulu');
  const popoverRef = React.useRef<HTMLDivElement>(null);

  // Close when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div className={`relative inline-block ${className || ''}`} ref={popoverRef}>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="gap-1.5 text-xs font-telugu border-red-200 text-red-700 hover:bg-red-50"
        title="తెలుగు అక్షరమాల / గుణింతాలు పలక (Telugu Character Picker)"
      >
        <Keyboard className="h-3.5 w-3.5 text-red-600" />
        <span>అక్షరమాల</span>
      </Button>

      {isOpen && (
        <div className="absolute left-0 top-full mt-2 z-50 w-80 sm:w-96 rounded-xl border border-gray-200 bg-white p-3 shadow-xl font-telugu text-sm">
          <div className="flex items-center justify-between pb-2 border-b">
            <span className="font-semibold text-gray-800 text-xs flex items-center gap-1">
              <Keyboard className="h-3.5 w-3.5 text-red-600" />
              తెలుగు అక్షర పలక (Aksharamala Picker)
            </span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="rounded-full p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Category Tabs */}
          <div className="flex gap-1 py-2 text-xs border-b">
            <button
              type="button"
              onClick={() => setTab('hallulu')}
              className={`px-2 py-1 rounded transition-colors ${
                tab === 'hallulu' ? 'bg-red-600 text-white font-medium' : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              హల్లులు
            </button>
            <button
              type="button"
              onClick={() => setTab('achulu')}
              className={`px-2 py-1 rounded transition-colors ${
                tab === 'achulu' ? 'bg-red-600 text-white font-medium' : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              అచ్చులు
            </button>
            <button
              type="button"
              onClick={() => setTab('gunintalu')}
              className={`px-2 py-1 rounded transition-colors ${
                tab === 'gunintalu' ? 'bg-red-600 text-white font-medium' : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              గుణింతాలు
            </button>
            <button
              type="button"
              onClick={() => setTab('numbers')}
              className={`px-2 py-1 rounded transition-colors ${
                tab === 'numbers' ? 'bg-red-600 text-white font-medium' : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              అంకెలు
            </button>
          </div>

          {/* Character Grid */}
          <div className="grid grid-cols-7 gap-1.5 pt-3 max-h-56 overflow-y-auto">
            {AKSHARAMALA[tab].map((char, index) => (
              <button
                key={`${char}-${index}`}
                type="button"
                onClick={() => {
                  onSelectChar(char);
                }}
                className="h-9 w-9 rounded-md border border-gray-200 bg-gray-50 text-base font-semibold text-gray-800 hover:bg-red-50 hover:border-red-300 hover:text-red-700 active:scale-95 transition-all flex items-center justify-center"
              >
                {char}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[10px] text-gray-400 text-center">
            అక్షరంపై క్లిక్ చేసి నేరుగా కర్సర్ ఉన్న స్థానంలో చేర్చండి
          </p>
        </div>
      )}
    </div>
  );
};
