import * as React from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import ImageExtension from '@tiptap/extension-image';
import LinkExtension from '@tiptap/extension-link';
import { useUploadImageMutation } from '@/store/apiSlice';
import { transliterateWordOffline, transliterateWordToTelugu } from '@/utils/teluguTransliterator';
import { TypingMode } from '@/types';
import { AksharamalaPicker } from './AksharamalaPicker';
import { Button } from '@/components/ui/button';
import {
  Bold,
  Italic,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Minus,
  Undo,
  Redo,
  Image as ImageIcon,
  Loader2,
  Languages,
} from 'lucide-react';
import { toast } from 'sonner';

interface TeluguTipTapEditorProps {
  content: string;
  onChange: (html: string) => void;
  typingMode: TypingMode;
  onToggleTypingMode?: () => void;
  placeholder?: string;
  className?: string;
}

export const TeluguTipTapEditor: React.FC<TeluguTipTapEditorProps> = ({
  content,
  onChange,
  typingMode,
  onToggleTypingMode,
  className,
}) => {
  const [uploadImage, { isLoading: isUploadingImage }] = useUploadImageMutation();
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Keep a ref to current typingMode so event handlers see the latest mode
  const typingModeRef = React.useRef(typingMode);
  React.useEffect(() => {
    typingModeRef.current = typingMode;
  }, [typingMode]);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [2, 3],
        },
      }),
      ImageExtension.configure({
        inline: true,
        allowBase64: false,
      }),
      LinkExtension.configure({
        openOnClick: false,
      }),
    ],
    content,
    editorProps: {
      attributes: {
        class:
          'tiptap-content font-telugu min-h-[300px] w-full p-4 focus:outline-none bg-white text-gray-900 leading-relaxed text-base',
      },
      handleKeyDown: (view, event) => {
        if (typingModeRef.current !== 'te') return false;

        // Intercept Space
        if (event.key === ' ' || event.code === 'Space') {
          const { state } = view;
          const { selection } = state;
          const { $from } = selection;

          if (!$from.sameParent(selection.$to)) return false;

          // Get text in current node before cursor
          const textBefore = $from.parent.textBetween(0, $from.parentOffset, undefined, '\uFFFC');
          const match = textBefore.match(/([a-zA-Z0-9]+)$/);

          if (match && /[a-zA-Z]/.test(match[1])) {
            const romanWord = match[1];
            const startOffset = $from.parentOffset - romanWord.length;
            const from = $from.start() + startOffset;
            const to = $from.start() + $from.parentOffset;

            // Get offline instant transliteration
            const offline = transliterateWordOffline(romanWord);
            const primaryTelugu = offline[0] || romanWord;

            // Dispatch transaction replacing roman word with Telugu word + space
            const tr = state.tr.replaceWith(
              from,
              to,
              state.schema.text(primaryTelugu + ' ')
            );
            view.dispatch(tr);

            // Refine async with Google Input Tools if available
            transliterateWordToTelugu(romanWord).then((candidates) => {
              if (candidates.length > 0 && candidates[0] !== primaryTelugu) {
                // If API returned a better match, we can silently adjust or let user continue
              }
            });

            return true;
          }
        }
        return false;
      },
    },
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  // Keep editor content synchronized if content prop changes externally
  React.useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content, false);
    }
  }, [content, editor]);

  // Handle inline image upload
  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];

    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      toast.error('చిత్రం ఫైల్ తప్పనిసరిగా JPEG, PNG లేదా WebP అయి ఉండాలి.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('చిత్రం పరిమాణం 5MB లోపు ఉండాలి.');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await uploadImage(formData).unwrap();
      const imageUrl = res.imageUrl || `/api/v1/public/images/${res.imageId}`;
      if (editor) {
        editor.chain().focus().setImage({ src: imageUrl, alt: file.name }).run();
      }
      toast.success('చిత్రం వ్యాసంలో చేర్చబడింది!');
    } catch (_err) {
      toast.error('చిత్రం అప్‌లోడ్ విఫలమైంది.');
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const insertCharacter = (char: string) => {
    if (editor) {
      editor.chain().focus().insertContent(char).run();
    }
  };

  if (!editor) {
    return null;
  }

  return (
    <div className={`rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden ${className || ''}`}>
      {/* Hidden file input for inline images */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleImageFileChange}
      />

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 border-b border-gray-200 bg-gray-50/80 p-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`h-8 w-8 p-0 ${editor.isActive('bold') ? 'bg-gray-200 text-gray-900 font-bold' : ''}`}
          title="Bold (బోల్డ్)"
        >
          <Bold className="h-4 w-4" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`h-8 w-8 p-0 ${editor.isActive('italic') ? 'bg-gray-200 text-gray-900' : ''}`}
          title="Italic (ఇటాలిక్)"
        >
          <Italic className="h-4 w-4" />
        </Button>

        <div className="h-5 w-px bg-gray-300 mx-1" />

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={`h-8 px-2 text-xs font-semibold ${
            editor.isActive('heading', { level: 2 }) ? 'bg-gray-200 text-gray-900' : ''
          }`}
          title="Heading 2 (ఉపశీర్షిక)"
        >
          <Heading2 className="h-4 w-4 mr-0.5" />
          H2
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          className={`h-8 px-2 text-xs font-semibold ${
            editor.isActive('heading', { level: 3 }) ? 'bg-gray-200 text-gray-900' : ''
          }`}
          title="Heading 3 (చిన్న శీర్షిక)"
        >
          <Heading3 className="h-4 w-4 mr-0.5" />
          H3
        </Button>

        <div className="h-5 w-px bg-gray-300 mx-1" />

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`h-8 w-8 p-0 ${editor.isActive('bulletList') ? 'bg-gray-200 text-gray-900' : ''}`}
          title="Bullet List (జాబితా)"
        >
          <List className="h-4 w-4" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={`h-8 w-8 p-0 ${editor.isActive('orderedList') ? 'bg-gray-200 text-gray-900' : ''}`}
          title="Ordered List (సంఖ్యల జాబితా)"
        >
          <ListOrdered className="h-4 w-4" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={`h-8 w-8 p-0 ${editor.isActive('blockquote') ? 'bg-gray-200 text-gray-900' : ''}`}
          title="Quote (ఉల్లేఖన)"
        >
          <Quote className="h-4 w-4" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
          className="h-8 w-8 p-0"
          title="Divider (విభజన గీత)"
        >
          <Minus className="h-4 w-4" />
        </Button>

        <div className="h-5 w-px bg-gray-300 mx-1" />

        {/* Inline Image Upload */}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploadingImage}
          className="h-8 gap-1.5 text-xs border-dashed text-gray-700 hover:text-red-700 hover:border-red-400"
          title="Insert Inline Image"
        >
          {isUploadingImage ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin text-red-600" />
          ) : (
            <ImageIcon className="h-3.5 w-3.5 text-red-600" />
          )}
          <span>Insert Image</span>
        </Button>

        {/* Telugu Aksharamala Picker */}
        <AksharamalaPicker onSelectChar={insertCharacter} />

        <div className="ml-auto flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => editor.chain().focus().undo().run()}
            disabled={!editor.can().undo()}
            className="h-8 w-8 p-0"
            title="Undo"
          >
            <Undo className="h-3.5 w-3.5" />
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => editor.chain().focus().redo().run()}
            disabled={!editor.can().redo()}
            className="h-8 w-8 p-0"
            title="Redo"
          >
            <Redo className="h-3.5 w-3.5" />
          </Button>

          {/* Typing mode indicator / toggle */}
          {onToggleTypingMode && (
            <button
              type="button"
              onClick={onToggleTypingMode}
              className={`ml-2 flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-all shadow-xs ${
                typingMode === 'te'
                  ? 'bg-red-600 text-white hover:bg-red-700'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
              title="టైపింగ్ భాష మార్చుకోండి (Ctrl + M)"
            >
              <Languages className="h-3.5 w-3.5" />
              <span>{typingMode === 'te' ? 'తెలుగు' : 'English'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Editor Body */}
      <EditorContent editor={editor} />
    </div>
  );
};
