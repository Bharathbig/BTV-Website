import * as React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '@/store/store';
import {
  useCreateArticleMutation,
  useUpdateArticleMutation,
  useSubmitArticleMutation,
  useGetReporterArticleByIdQuery,
  useGetCategoriesQuery,
  useGetLocalitiesQuery,
} from '@/store/apiSlice';
import { TypingMode } from '@/types';
import { TeluguPhoneticInput } from '@/components/editor/TeluguPhoneticInput';
import { TeluguPhoneticTextarea } from '@/components/editor/TeluguPhoneticTextarea';
import { TeluguTipTapEditor } from '@/components/editor/TeluguTipTapEditor';
import { ImageBlobUploader } from '@/components/editor/ImageBlobUploader';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { groupLocalitiesByState, getStateDisplayName } from '@/utils/localityUtils';
import {
  Save,
  Send,
  ChevronLeft,
  Languages,
  AlertTriangle,
  Loader2,
  Keyboard,
  Info,
} from 'lucide-react';
import { toast } from 'sonner';

export const ArticleEditorPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const articleId = id ? parseInt(id, 10) : undefined;
  const isEditing = Boolean(articleId);

  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);

  React.useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  // Queries & Mutations
  const { data: categories } = useGetCategoriesQuery();
  const { data: localities } = useGetLocalitiesQuery();
  const groupedLocalities = React.useMemo(() => groupLocalitiesByState(localities), [localities]);
  const { data: existingArticle, isLoading: isLoadingArticle } = useGetReporterArticleByIdQuery(
    articleId!,
    { skip: !isEditing }
  );

  const [createArticle, { isLoading: isCreating }] = useCreateArticleMutation();
  const [updateArticle, { isLoading: isUpdating }] = useUpdateArticleMutation();
  const [submitArticle, { isLoading: isSubmitting }] = useSubmitArticleMutation();

  // Form State
  const [typingMode, setTypingMode] = React.useState<TypingMode>('te');
  const [title, setTitle] = React.useState('');
  const [summary, setSummary] = React.useState('');
  const [content, setContent] = React.useState('');
  const [coverImageId, setCoverImageId] = React.useState<string | null>(null);
  const [coverImageUrl, setCoverImageUrl] = React.useState<string | null>(null);
  const [categoryId, setCategoryId] = React.useState<number | ''>('');
  const [localityId, setLocalityId] = React.useState<number | ''>('');
  const [languageCode, setLanguageCode] = React.useState<'te' | 'en'>('te');

  // Populate form if editing
  React.useEffect(() => {
    if (existingArticle) {
      setTitle(existingArticle.title || '');
      setSummary(existingArticle.summary || '');
      setContent(existingArticle.sanitizedContent || '');
      setCoverImageId(existingArticle.coverImageId || null);
      setCoverImageUrl(existingArticle.coverImageUrl || null);
      setCategoryId(existingArticle.categoryId || '');
      setLocalityId(existingArticle.localityId || '');
      setLanguageCode((existingArticle.languageCode as 'te' | 'en') || 'te');
    } else if (user?.assignedLocalityId && !localityId) {
      setLocalityId(user.assignedLocalityId);
    }
  }, [existingArticle, user, localityId]);

  // Keyboard shortcut: Ctrl + M to toggle Typing Mode
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'm' || e.key === 'M')) {
        e.preventDefault();
        setTypingMode((prev) => (prev === 'te' ? 'en' : 'te'));
        toast.info(
          typingMode === 'te'
            ? 'Switched to English typing mode'
            : 'Telugu phonetic typing mode activated (Type English words + Space)'
        );
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [typingMode]);

  const toggleTypingMode = () => {
    setTypingMode((prev) => (prev === 'te' ? 'en' : 'te'));
  };

  const validateForm = () => {
    if (!title.trim()) {
      toast.error('Please enter an article title.');
      return false;
    }
    if (!summary.trim()) {
      toast.error('Please enter a brief summary / highlight.');
      return false;
    }
    if (!content.trim() || content === '<p></p>') {
      toast.error('Please write the article body content.');
      return false;
    }
    if (!categoryId) {
      toast.error('Please select a news category.');
      return false;
    }
    if (!localityId) {
      toast.error('Please select an article locality.');
      return false;
    }
    return true;
  };

  const handleSave = async (submitAfterSave = false) => {
    if (!validateForm()) return;

    const payload = {
      title: title.trim(),
      summary: summary.trim(),
      rawHtmlContent: content,
      coverImageId: coverImageId || null,
      languageCode,
      localityId: Number(localityId),
      categoryId: Number(categoryId),
    };

    try {
      let savedArticleId = articleId;

      if (isEditing && articleId) {
        await updateArticle({ id: articleId, data: payload }).unwrap();
        toast.success('Article updated successfully!');
      } else {
        const res = await createArticle(payload).unwrap();
        savedArticleId = res.id;
        toast.success('Article saved as draft!');
      }

      if (submitAfterSave && savedArticleId) {
        await submitArticle(savedArticleId).unwrap();
        toast.success('Article submitted for editorial review!');
        navigate('/reporter');
      } else if (!isEditing && savedArticleId) {
        navigate(`/reporter/editor/${savedArticleId}`);
      }
    } catch (err: unknown) {
      const errorMsg =
        (err as { data?: { detail?: string } })?.data?.detail ||
        'Failed to save article. Please verify all fields.';
      toast.error(errorMsg);
    }
  };

  const isSaving = isCreating || isUpdating || isSubmitting;

  if (isEditing && isLoadingArticle) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl space-y-6">
        <Skeleton className="h-10 w-48 rounded-md" />
        <Skeleton className="h-64 w-full rounded-xl" />
        <Skeleton className="h-12 w-full rounded-md" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Top Navigation & Action Bar */}
      <div className="sticky top-20 z-30 mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gray-200 bg-white/95 p-4 shadow-sm backdrop-blur-md">
        <div className="flex items-center gap-3">
          <Link to="/reporter">
            <Button variant="ghost" size="sm" className="h-8 gap-1 text-xs text-gray-600 hover:text-red-600">
              <ChevronLeft className="h-4 w-4" />
              Back to Studio
            </Button>
          </Link>
          <div className="h-4 w-px bg-gray-200" />
          <h2 className="text-base font-bold text-gray-900">
            {isEditing ? 'Edit Article' : 'Write New Article'}
          </h2>
        </div>

        {/* Action buttons & Language Switcher */}
        <div className="flex items-center gap-2">
          {/* Language Mode Toggle Button */}
          <button
            type="button"
            onClick={toggleTypingMode}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-xs border ${
              typingMode === 'te'
                ? 'bg-red-600 text-white border-red-700 hover:bg-red-700'
                : 'bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200'
            }`}
            title="Toggle typing language (Ctrl + M)"
          >
            <Languages className="h-4 w-4" />
            <span>{typingMode === 'te' ? 'Telugu Typing (Phonetic)' : 'English Typing'}</span>
            <span className="text-[10px] opacity-75 font-mono ml-0.5">[Ctrl+M]</span>
          </button>

          {/* Save Draft */}
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isSaving}
            onClick={() => handleSave(false)}
            className="h-9 gap-1.5 text-xs text-gray-700 hover:text-red-700 hover:bg-red-50"
          >
            {isUpdating || isCreating ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            Save Draft
          </Button>

          {/* Submit for Review */}
          <Button
            type="button"
            size="sm"
            disabled={isSaving}
            onClick={() => handleSave(true)}
            className="h-9 gap-1.5 text-xs bg-red-600 hover:bg-red-700 text-white shadow-sm"
          >
            {isSubmitting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Send className="h-3.5 w-3.5" />
            )}
            Submit for Review
          </Button>
        </div>
      </div>

      {/* Editor Warning Banner if Changes Requested */}
      {existingArticle?.status === 'CHANGES_REQUESTED' && (
        <div className="mb-6 rounded-xl border-l-4 border-amber-500 bg-amber-50 p-4 shadow-xs">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-amber-900">
                Editor Review Notes:
              </h4>
              <p className="text-xs text-amber-800 leading-relaxed font-semibold">
                &quot;{existingArticle.rejectionReason || 'Please make requested revisions and re-submit.'}&quot;
              </p>
              <p className="text-[11px] text-amber-700 pt-1">
                Make your revisions below and click &quot;Submit for Review&quot; when ready.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Helper Tip Box */}
      <div className="mb-6 rounded-lg bg-blue-50/80 border border-blue-200 p-3 text-xs text-blue-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Info className="h-4 w-4 text-blue-600 shrink-0" />
          <span>
            <strong>Telugu Phonetic Typing Tip:</strong> Type words phonetically in English (e.g. &quot;gajuwaka lo nedu&quot;) and press <strong>Space</strong> to convert to Telugu script (&quot;గాజువాక లో నేడు&quot;).
          </span>
        </div>
        <div className="flex items-center gap-1 text-[11px] font-mono text-blue-700 bg-blue-100 px-2 py-0.5 rounded">
          <Keyboard className="h-3.5 w-3.5" />
          <span>Ctrl+M</span>
        </div>
      </div>

      {/* Main Editor Form */}
      <div className="space-y-6 bg-white p-6 sm:p-8 rounded-2xl border border-gray-200 shadow-xs">
        {/* Locality, Category & Language row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Locality */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-700">Locality *</label>
            <Select
              value={localityId}
              onChange={(e) => setLocalityId(Number(e.target.value))}
            >
              <option value="">Select Locality / Region</option>
              {Object.entries(groupedLocalities).map(([state, locs]) => (
                <optgroup key={state} label={getStateDisplayName(state)}>
                  {locs.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.name} {loc.nameTe ? `(${loc.nameTe})` : ''}
                    </option>
                  ))}
                </optgroup>
              ))}
            </Select>
          </div>

          {/* Category */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-700">Category *</label>
            <Select
              value={categoryId}
              onChange={(e) => setCategoryId(Number(e.target.value))}
            >
              <option value="">Select Category</option>
              {categories?.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name} ({cat.nameTe})
                </option>
              ))}
            </Select>
          </div>

          {/* Language Code */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-700">Article Language</label>
            <Select
              value={languageCode}
              onChange={(e) => setLanguageCode(e.target.value as 'te' | 'en')}
            >
              <option value="te">Telugu (తెలుగు)</option>
              <option value="en">English</option>
            </Select>
          </div>
        </div>

        {/* Cover Image Uploader */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-gray-700 flex items-center justify-between">
            <span>Cover Image</span>
            <span className="text-[11px] text-gray-400 font-normal">Max size: 5MB</span>
          </label>
          <ImageBlobUploader
            coverImageId={coverImageId}
            coverImageUrl={coverImageUrl}
            onChange={(newId, newUrl) => {
              setCoverImageId(newId);
              setCoverImageUrl(newUrl);
            }}
          />
        </div>

        {/* Article Title */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-gray-700">Article Headline / Title *</label>
            <span className="text-[11px] text-gray-400 font-sans">{title.length} / 300</span>
          </div>
          <TeluguPhoneticInput
            value={title}
            onChange={setTitle}
            typingMode={typingMode}
            placeholder="Type headline in Telugu (e.g. gajuwaka lo nedu + space) or English..."
            className="text-base font-bold font-telugu h-11"
            maxLength={300}
          />
        </div>

        {/* Article Summary */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-gray-700">Summary / Highlights *</label>
            <span className="text-[11px] text-gray-400 font-sans">{summary.length} / 800</span>
          </div>
          <TeluguPhoneticTextarea
            value={summary}
            onChange={setSummary}
            typingMode={typingMode}
            rows={3}
            placeholder="Type 2-3 sentence overview in Telugu or English..."
            maxLength={800}
          />
        </div>

        {/* Rich Text Editor Body */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-gray-700 flex items-center justify-between">
            <span>Article Body Content *</span>
            <span className="text-[11px] text-gray-500 font-normal">
              Supports formatting, headings, quotes, and inline images
            </span>
          </label>
          <TeluguTipTapEditor
            content={content}
            onChange={setContent}
            typingMode={typingMode}
            onToggleTypingMode={toggleTypingMode}
          />
        </div>
      </div>
    </div>
  );
};
