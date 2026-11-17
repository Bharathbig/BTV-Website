import * as React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '@/store/store';
import {
  useCreateArticleMutation,
  useUpdateArticleMutation,
  useSubmitArticleMutation,
  useApproveArticleMutation,
  useUpdateArticleBreakingMutation,
  useUploadImageMutation,
  useGetReporterArticleByIdQuery,
  useGetCategoriesQuery,
  useGetLocalitiesQuery,
} from '@/store/apiSlice';
import { TypingMode } from '@/types';
import { groupLocalitiesByState, getStateDisplayName } from '@/utils/localityUtils';
import {
  CARD_THEMES,
  renderCardToCanvas,
  downloadCanvas,
  CardTheme,
} from '@/utils/cardRenderer';
import { TeluguPhoneticInput } from '@/components/editor/TeluguPhoneticInput';
import { TeluguPhoneticTextarea } from '@/components/editor/TeluguPhoneticTextarea';
import { TeluguTipTapEditor } from '@/components/editor/TeluguTipTapEditor';
import { ImageBlobUploader } from '@/components/editor/ImageBlobUploader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Save,
  Send,
  ChevronLeft,
  Download,
  Sparkles,
  Layers,
  Upload,
  RotateCcw,
  CheckCircle2,
  Copy,
  Check,
  Eye,
  Sliders,
  Palette,
  FileText,
  User,
  MapPin,
  Flame,
  AlertTriangle,
  Loader2,
  Keyboard,
  Info,
  Maximize2,
  Share2,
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

  // Workspace View Mode: 'split' | 'article' | 'card'
  const [activeTab, setActiveTab] = React.useState<'split' | 'article' | 'card'>('split');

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
  const [approveArticle, { isLoading: isApproving }] = useApproveArticleMutation();
  const [updateArticleBreaking, { isLoading: isUpdatingBreaking }] = useUpdateArticleBreakingMutation();

  // Core Article Form State
  const [typingMode, setTypingMode] = React.useState<TypingMode>('te');
  const [languageMode, setLanguageMode] = React.useState<'te' | 'en'>('te');
  const [title, setTitle] = React.useState('');
  const [summary, setSummary] = React.useState('');
  const [content, setContent] = React.useState('');
  const [coverImageId, setCoverImageId] = React.useState<string | null>(null);
  const [coverImageUrl, setCoverImageUrl] = React.useState<string | null>(null);
  const [categoryId, setCategoryId] = React.useState<number | ''>('');
  const [localityId, setLocalityId] = React.useState<number | ''>('');
  const [isBreaking, setIsBreaking] = React.useState<boolean>(false);

  const handleToggleBreaking = async (checked: boolean) => {
    setIsBreaking(checked);
    if (isEditing && articleId && existingArticle?.status === 'PUBLISHED') {
      try {
        await updateArticleBreaking({ id: articleId, breaking: checked }).unwrap();
        toast.success(
          checked
            ? 'Article marked as BREAKING NEWS. Ticker updated!'
            : 'Breaking news tag removed successfully.'
        );
      } catch (err: unknown) {
        toast.error('Failed to update breaking status.');
      }
    }
  };

  // 9:16 Card Studio Typography & Layout Controls
  const [titleSize, setTitleSize] = React.useState<number>(56);
  const [descriptionSize, setDescriptionSize] = React.useState<number>(50);
  const [gap, setGap] = React.useState<number>(20);
  const [autoFitText, setAutoFitText] = React.useState<boolean>(true);

  // 9:16 Card Design & Colors
  const [activeTheme, setActiveTheme] = React.useState<string>('royal-red');
  const [titleColor, setTitleColor] = React.useState<string>(CARD_THEMES['royal-red'].titleColor);
  const [highlightColor, setHighlightColor] = React.useState<string>(CARD_THEMES['royal-red'].highlightColor);
  const [textColor, setTextColor] = React.useState<string>(CARD_THEMES['royal-red'].textColor);
  const [accentColor, setAccentColor] = React.useState<string>(CARD_THEMES['royal-red'].accentColor);

  // 9:16 Photo Pan & Zoom
  const [crop, setCrop] = React.useState<{ zoom: number; x: number; y: number }>({
    zoom: 1,
    x: 50,
    y: 50,
  });

  // Reporter Details for Card Badge
  const [reporterName, setReporterName] = React.useState<string>(user?.fullName || '');
  const [reporterDesignation, setReporterDesignation] = React.useState<string>('BTV Bureau');

  // Published share link state
  const [publishedSlug, setPublishedSlug] = React.useState<string>('');
  const [copiedLink, setCopiedLink] = React.useState<boolean>(false);

  // Canvas Ref & State
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const [isRenderingCanvas, setIsRenderingCanvas] = React.useState<boolean>(false);

  // Confirmation Modals State
  const [isSubmitModalOpen, setIsSubmitModalOpen] = React.useState<boolean>(false);
  const [isPublishModalOpen, setIsPublishModalOpen] = React.useState<boolean>(false);

  // Load existing article when editing
  React.useEffect(() => {
    if (existingArticle) {
      setTitle(existingArticle.title || '');
      setSummary(existingArticle.summary || '');
      setContent(existingArticle.sanitizedContent || '');
      setCoverImageId(existingArticle.coverImageId || null);
      if (existingArticle.coverImageId) {
        setCoverImageUrl(`/api/v1/public/images/${existingArticle.coverImageId}`);
      } else if (existingArticle.coverImageUrl) {
        setCoverImageUrl(existingArticle.coverImageUrl);
      }
      setCategoryId(existingArticle.categoryId || '');
      setLocalityId(existingArticle.localityId || '');
      setLanguageMode((existingArticle.languageCode as 'te' | 'en') || 'te');
      setReporterName(existingArticle.authorName || user?.fullName || '');
      setPublishedSlug(existingArticle.slug || '');
      if (existingArticle.breaking) {
        setIsBreaking(true);
      }
    } else if (user) {
      if (user.fullName && !reporterName) setReporterName(user.fullName);
      if (user.assignedLocalityId && !localityId) setLocalityId(user.assignedLocalityId);
    }
  }, [existingArticle, user]);

  // Keyboard shortcut Ctrl+M for Telugu typing toggle
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'm' || e.key === 'M')) {
        e.preventDefault();
        setTypingMode((prev) => {
          const next = prev === 'te' ? 'en' : 'te';
          toast.info(next === 'te' ? 'Telugu Phonetic typing mode activated' : 'English typing mode enabled');
          return next;
        });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const toggleTypingMode = () => {
    setTypingMode((prev) => (prev === 'te' ? 'en' : 'te'));
  };

  // Theme Preset Change
  const handleThemeSelect = (themeKey: string) => {
    const t = CARD_THEMES[themeKey];
    if (t) {
      setActiveTheme(themeKey);
      setTitleColor(t.titleColor);
      setHighlightColor(t.highlightColor);
      setTextColor(t.textColor);
      setAccentColor(t.accentColor);
    }
  };

  // Render 9:16 Canvas
  const triggerCanvasRender = React.useCallback(async () => {
    if (!canvasRef.current) return;
    setIsRenderingCanvas(true);
    try {
      await renderCardToCanvas(canvasRef.current, {
        title,
        description: summary,
        titleSize,
        descriptionSize,
        gap,
        theme: activeTheme,
        titleColor,
        highlightColor,
        textColor,
        accentColor,
        reporterName,
        reporterDesignation,
        imageUrl: coverImageUrl,
        crop,
        language: languageMode,
        publishedDate: existingArticle?.publishedAt || new Date(),
      });
    } catch (err) {
      console.error('Error rendering card preview:', err);
    } finally {
      setIsRenderingCanvas(false);
    }
  }, [
    title,
    summary,
    titleSize,
    descriptionSize,
    gap,
    activeTheme,
    titleColor,
    highlightColor,
    textColor,
    accentColor,
    reporterName,
    reporterDesignation,
    coverImageUrl,
    crop,
    languageMode,
    existingArticle,
  ]);

  // Debounced render
  React.useEffect(() => {
    const timeout = setTimeout(() => {
      triggerCanvasRender();
    }, 120);
    return () => clearTimeout(timeout);
  }, [triggerCanvasRender]);

  // Form Validation
  const validateForm = () => {
    if (!title.trim()) {
      toast.error('Please enter an article title/headline.');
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
      toast.error('Please select a reporting locality / district.');
      return false;
    }
    return true;
  };

  // Save Draft / Submit for Review / Direct Publish
  const handleSave = async (submitAfterSave = false, approveDirectly = false) => {
    if (!validateForm()) return;

    const payload = {
      title: title.trim(),
      summary: summary.trim(),
      rawHtmlContent: content,
      coverImageId: coverImageId || null,
      categoryId: Number(categoryId),
      localityId: Number(localityId),
      languageCode: languageMode,
    };

    try {
      let savedArticleId = articleId;
      if (isEditing && articleId) {
        const updated = await updateArticle({ id: articleId, data: payload }).unwrap();
        setPublishedSlug(updated.slug);
        toast.success('Article updated successfully!');
      } else {
        const created = await createArticle(payload).unwrap();
        savedArticleId = created.id;
        setPublishedSlug(created.slug);
        toast.success('Article draft created successfully!');
      }

      if (submitAfterSave && savedArticleId) {
        await submitArticle(savedArticleId).unwrap();
        toast.success('Article submitted for Editorial Review!');
        navigate('/reporter');
      } else if (approveDirectly && savedArticleId) {
        await approveArticle({ id: savedArticleId, data: { breaking: isBreaking } }).unwrap();
        toast.success('Article approved and published live!');
        navigate('/');
      } else if (!isEditing && savedArticleId) {
        navigate(`/reporter/editor/${savedArticleId}`);
      }
    } catch (err: unknown) {
      const msg =
        (err as { data?: { detail?: string } })?.data?.detail ||
        'Error saving article. Please check input fields.';
      toast.error(msg);
    }
  };

  // Downloads for 9:16 Canvas
  const handleDownload = (format: 'png' | 'jpeg') => {
    if (!canvasRef.current) return;
    const safeTitle = (title.trim() || 'btv-news-card').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const filename = `${safeTitle}-${format === 'jpeg' ? 'story.jpg' : 'card.png'}`;
    downloadCanvas(canvasRef.current, filename, format);
    toast.success(`Downloaded ${format.toUpperCase()} 9:16 card!`);
  };

  const copyShareLink = () => {
    if (!publishedSlug) return;
    const url = `${window.location.origin}/article/${publishedSlug}`;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    toast.success('Article URL copied to clipboard!');
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const isEditorOrAdmin = user?.role === 'ROLE_EDITOR' || user?.role === 'ROLE_ADMIN';

  if (isLoadingArticle) {
    return (
      <div className="container mx-auto px-4 py-16 flex flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 text-red-500 animate-spin" />
        <p className="text-sm text-slate-300">Loading article editor...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-7xl">
      {/* Top Header & Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <Link
            to="/reporter"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-slate-200 hover:text-white transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Back to Reporter Studio</span>
          </Link>
          <div className="h-4 w-px bg-white/15 hidden sm:block" />
          <h1 className="text-lg font-black text-white flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-red-500" />
            <span>{isEditing ? 'Edit News Article & 9:16 Card' : 'BTV Newsroom & 9:16 Card Studio'}</span>
          </h1>
          {existingArticle && (
            <Badge className="bg-red-950/60 text-[#F3C74A] border border-red-500/30 text-[11px] font-bold">
              {existingArticle.status}
            </Badge>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Telugu Typing Mode Toggle Button */}
          <button
            type="button"
            onClick={toggleTypingMode}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              typingMode === 'te'
                ? 'bg-red-600 text-white shadow-lg shadow-red-900/40'
                : 'bg-white/5 hover:bg-white/10 text-slate-300 border border-white/15'
            }`}
          >
            <span>{typingMode === 'te' ? 'తెలుగు Typing (Phonetic)' : 'English Typing'}</span>
            <span className="text-[10px] opacity-75 font-mono">[Ctrl+M]</span>
          </button>

          {/* Save Draft */}
          <Button
            type="button"
            onClick={() => handleSave(false, false)}
            disabled={isCreating || isUpdating}
            className="h-9 px-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/15"
          >
            {isCreating || isUpdating ? (
              <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5 mr-1.5" />
            )}
            <span>Save Draft</span>
          </Button>

          {/* Submit for Review (Reporters) */}
          <Button
            type="button"
            onClick={() => {
              if (validateForm()) setIsSubmitModalOpen(true);
            }}
            disabled={isCreating || isUpdating || isSubmitting}
            className="h-9 px-4 rounded-xl bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white text-xs font-bold shadow-lg shadow-red-900/40"
          >
            {isSubmitting ? (
              <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
            ) : (
              <Send className="h-3.5 w-3.5 mr-1.5" />
            )}
            <span>Submit for Review</span>
          </Button>

          {/* Direct Publish (Editors/Admin) */}
          {isEditorOrAdmin && (
            <Button
              type="button"
              onClick={() => {
                if (validateForm()) setIsPublishModalOpen(true);
              }}
              disabled={isCreating || isUpdating || isApproving}
              className="h-9 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white text-xs font-bold shadow-lg shadow-emerald-900/40"
            >
              {isApproving ? (
                <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
              ) : (
                <CheckCircle2 className="h-3.5 w-3.5 mr-1.5" />
              )}
              <span>Approve & Publish Live</span>
            </Button>
          )}
        </div>
      </div>

      {/* Changes Requested Feedback Banner */}
      {existingArticle?.status === 'CHANGES_REQUESTED' && existingArticle.rejectionReason && (
        <div className="mb-6 rounded-2xl bg-amber-950/40 border border-amber-500/40 p-4 text-amber-200 text-xs flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="font-bold text-amber-300">Editorial Feedback (Changes Requested):</h4>
            <p className="leading-relaxed font-sans">{existingArticle.rejectionReason}</p>
          </div>
        </div>
      )}

      {/* Typing Tip Bar */}
      <div className="flex items-center justify-between bg-blue-950/40 border border-blue-500/30 px-4 py-2.5 rounded-xl text-xs text-blue-200 mb-6">
        <div className="flex items-center gap-2">
          <Info className="h-4 w-4 text-blue-400 shrink-0" />
          <span>
            <strong>Telugu Phonetic Typing:</strong> Type words in English (e.g. &quot;gajuwaka lo nedu&quot;) and press <strong>Space</strong> to convert to Telugu script (&quot;గాజువాక లో నేడు&quot;). Press <strong>Ctrl+M</strong> to toggle English/Telugu.
          </span>
        </div>
        <div className="hidden sm:flex items-center gap-1 text-[11px] font-mono text-blue-300 bg-blue-900/60 px-2 py-0.5 rounded border border-blue-400/20">
          <Keyboard className="h-3.5 w-3.5" />
          <span>Ctrl+M</span>
        </div>
      </div>

      {/* View Switcher Tabs */}
      <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('split')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'split'
                ? 'bg-red-600 text-white shadow-md shadow-red-950/60'
                : 'bg-white/5 hover:bg-white/10 text-slate-300'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Studio Split View</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('article')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'article'
                ? 'bg-red-600 text-white shadow-md shadow-red-950/60'
                : 'bg-white/5 hover:bg-white/10 text-slate-300'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Full Article & TipTap Editor</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('card')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'card'
                ? 'bg-red-600 text-white shadow-md shadow-red-950/60'
                : 'bg-white/5 hover:bg-white/10 text-slate-300'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>9:16 Card Canvas Studio</span>
          </button>
        </div>

        {publishedSlug && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={copyShareLink}
            className="text-xs text-yellow-300 border-yellow-500/30 bg-yellow-950/30 hover:bg-yellow-900/40 gap-1.5"
          >
            {copiedLink ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copiedLink ? 'Link Copied!' : 'Copy Article Link'}</span>
          </Button>
        )}
      </div>

      {/* Main Studio Grid */}
      <div className={`grid gap-8 items-start ${activeTab === 'split' ? 'grid-cols-1 lg:grid-cols-12' : 'grid-cols-1'}`}>
        {/* ========================================================= */}
        {/* LEFT / PRIMARY COLUMN: ARTICLE FORM & RICH TEXT EDITOR    */}
        {/* ========================================================= */}
        {(activeTab === 'split' || activeTab === 'article') && (
          <div className={`${activeTab === 'split' ? 'lg:col-span-7' : 'max-w-5xl mx-auto w-full'} space-y-6`}>
            {/* Metadata Card: Locality, Category, Language */}
            <div className="rounded-2xl bg-[#0D1635]/80 backdrop-blur-xl border border-white/15 p-6 shadow-xl space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#F3C74A] border-b border-white/10 pb-2">
                1. Article Classification & Region
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Locality Selector */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-red-500" />
                    <span>Locality / Region *</span>
                  </label>
                  <select
                    value={localityId}
                    onChange={(e) => setLocalityId(e.target.value ? Number(e.target.value) : '')}
                    className="w-full h-10 px-3 text-xs font-medium rounded-xl border border-white/15 bg-slate-900/90 text-white hover:bg-slate-800 transition-colors focus:ring-1 focus:ring-red-500 focus:outline-none"
                  >
                    <option value="">Select Locality</option>
                    {Object.entries(groupedLocalities).map(([state, locs]) => (
                      <optgroup key={state} label={getStateDisplayName(state)} className="bg-[#0B132B] text-[#F3C74A] font-bold">
                        {locs.map((loc) => (
                          <option key={loc.id} value={loc.id} className="bg-[#0B132B] text-white">
                            {loc.name} {loc.nameTe ? `(${loc.nameTe})` : ''}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </div>

                {/* Category Selector */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-200">Category *</label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value ? Number(e.target.value) : '')}
                    className="w-full h-10 px-3 text-xs font-medium rounded-xl border border-white/15 bg-slate-900/90 text-white hover:bg-slate-800 transition-colors focus:ring-1 focus:ring-red-500 focus:outline-none"
                  >
                    <option value="">Select Category</option>
                    {categories?.map((cat) => (
                      <option key={cat.id} value={cat.id} className="bg-[#0B132B] text-white">
                        {cat.name} ({cat.nameTe})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Article Language */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-200">Article Language</label>
                  <select
                    value={languageMode}
                    onChange={(e) => setLanguageMode(e.target.value as 'te' | 'en')}
                    className="w-full h-10 px-3 text-xs font-medium rounded-xl border border-white/15 bg-slate-900/90 text-white hover:bg-slate-800 transition-colors focus:ring-1 focus:ring-red-500 focus:outline-none"
                  >
                    <option value="te" className="bg-[#0B132B] text-white">Telugu (తెలుగు)</option>
                    <option value="en" className="bg-[#0B132B] text-white">English</option>
                  </select>
                </div>

                {/* Breaking News Tag Switch (Editors / Admins) */}
                {isEditorOrAdmin && (
                  <div className="pt-3 border-t border-white/10 flex items-center justify-between col-span-1 sm:col-span-3 bg-red-950/20 p-3 rounded-xl border border-red-500/20">
                    <div className="flex items-center gap-2">
                      <Flame className={`h-4 w-4 ${isBreaking ? 'text-red-500 fill-red-500 animate-pulse' : 'text-slate-400'}`} />
                      <div>
                        <span className="text-xs font-bold text-red-200 block">Breaking News Tag</span>
                        <span className="text-[11px] text-slate-400 block">
                          {isBreaking
                            ? 'Active: Appears with glowing BREAKING tag in top ticker and featured feeds'
                            : 'Standard article (no breaking news tag)'}
                        </span>
                      </div>
                    </div>
                    <Switch
                      checked={isBreaking}
                      disabled={isUpdatingBreaking}
                      onCheckedChange={handleToggleBreaking}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Cover Image Upload Card */}
            <div className="rounded-2xl bg-[#0D1635]/80 backdrop-blur-xl border border-white/15 p-6 shadow-xl space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#F3C74A] border-b border-white/10 pb-2">
                2. Article Cover Photo & Media
              </h3>
              <ImageBlobUploader
                coverImageId={coverImageId}
                coverImageUrl={coverImageUrl}
                onChange={(newId, newUrl) => {
                  setCoverImageId(newId);
                  setCoverImageUrl(newUrl);
                }}
              />
            </div>

            {/* Headline / Title Card */}
            <div className="rounded-2xl bg-[#0D1635]/80 backdrop-blur-xl border border-white/15 p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#F3C74A]">
                  3. Article Headline / Title *
                </h3>
                <span className="text-[11px] text-slate-400 font-sans">{title.length} / 300</span>
              </div>
              <TeluguPhoneticInput
                value={title}
                onChange={setTitle}
                typingMode={typingMode}
                placeholder="Type headline in Telugu (e.g. gajuwaka lo nedu + space) or English..."
                className="text-base font-bold font-telugu h-11 bg-slate-900/90 border-white/15 text-white"
                maxLength={300}
              />
            </div>

            {/* Summary / Highlights Card */}
            <div className="rounded-2xl bg-[#0D1635]/80 backdrop-blur-xl border border-white/15 p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#F3C74A]">
                  4. Summary / Highlights (Used in News Card) *
                </h3>
                <span className="text-[11px] text-slate-400 font-sans">{summary.length} / 800</span>
              </div>
              <TeluguPhoneticTextarea
                value={summary}
                onChange={setSummary}
                typingMode={typingMode}
                rows={3}
                placeholder="Type 2-3 sentence story highlights in Telugu or English..."
                className="bg-slate-900/90 border-white/15 text-white"
                maxLength={800}
              />
            </div>

            {/* Rich Text Full Article Body (TipTap Editor with Aksharamala Picker) */}
            <div className="rounded-2xl bg-[#0D1635]/80 backdrop-blur-xl border border-white/15 p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#F3C74A]">
                  5. Full Article Body Content *
                </h3>
                <span className="text-[11px] text-slate-400 font-sans">
                  Rich Text: Headings, Blockquotes, Lists & Aksharamala
                </span>
              </div>
              <TeluguTipTapEditor
                content={content}
                onChange={setContent}
                typingMode={typingMode}
                onToggleTypingMode={toggleTypingMode}
                className="min-h-[300px]"
              />
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* RIGHT COLUMN: 9:16 LIVE CANVAS CARD STUDIO & CONTROLS     */}
        {/* ========================================================= */}
        {(activeTab === 'split' || activeTab === 'card') && (
          <div className={`${activeTab === 'split' ? 'lg:col-span-5' : 'max-w-4xl mx-auto w-full'} space-y-6`}>
            {/* Live 9:16 Preview Card */}
            <div className="rounded-2xl bg-[#0D1635]/90 backdrop-blur-xl border border-white/15 p-5 shadow-2xl space-y-4 sticky top-20">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-ping" />
                  <span className="text-xs font-black uppercase tracking-wider text-white">Live 9:16 News Card</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => triggerCanvasRender()}
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-slate-300 text-xs flex items-center gap-1"
                    title="Refresh Preview"
                  >
                    <RotateCcw className={`h-3.5 w-3.5 ${isRenderingCanvas ? 'animate-spin' : ''}`} />
                    <span>Render</span>
                  </button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => handleDownload('png')}
                    className="h-7 text-xs bg-red-600 hover:bg-red-500 text-white font-bold gap-1 px-2.5"
                  >
                    <Download className="h-3 w-3" />
                    <span>PNG</span>
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => handleDownload('jpeg')}
                    className="h-7 text-xs bg-[#2563EB] hover:bg-blue-500 text-white font-bold gap-1 px-2.5"
                  >
                    <Download className="h-3 w-3" />
                    <span>Story JPG</span>
                  </Button>
                </div>
              </div>

              {/* Canvas Preview Stage (9:16 Aspect Ratio) */}
              <div className="relative mx-auto rounded-xl overflow-hidden shadow-2xl border border-white/15 bg-black max-w-[360px] aspect-[9/16] flex items-center justify-center">
                <canvas
                  ref={canvasRef}
                  width={1080}
                  height={1920}
                  className="w-full h-full object-contain"
                />
              </div>

              {/* 9 Theme Presets (matching the zip) */}
              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                  <span className="flex items-center gap-1.5 text-[#F3C74A]">
                    <Palette className="h-3.5 w-3.5" />
                    Theme Presets
                  </span>
                  <span className="text-[10px] text-slate-400 capitalize">{activeTheme}</span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {Object.keys(CARD_THEMES).map((themeKey) => (
                    <button
                      key={themeKey}
                      type="button"
                      onClick={() => handleThemeSelect(themeKey)}
                      className={`px-2 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all border ${
                        activeTheme === themeKey
                          ? 'bg-red-600 text-white border-red-400 shadow-md'
                          : 'bg-white/5 hover:bg-white/10 text-slate-300 border-white/10'
                      }`}
                    >
                      {themeKey.replace('-', ' ')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Typography Steppers */}
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/10">
                {/* Title Size */}
                <div className="space-y-1">
                  <span className="text-[11px] font-semibold text-slate-300 block">Title Size</span>
                  <div className="flex items-center justify-between bg-white/5 p-1 rounded-lg border border-white/10">
                    <button
                      type="button"
                      onClick={() => setTitleSize((s) => Math.max(28, s - 2))}
                      className="h-6 w-6 rounded bg-white/10 hover:bg-white/20 text-white text-xs font-bold"
                    >
                      −
                    </button>
                    <span className="text-[11px] font-bold text-[#F3C74A]">{titleSize}px</span>
                    <button
                      type="button"
                      onClick={() => setTitleSize((s) => Math.min(96, s + 2))}
                      className="h-6 w-6 rounded bg-white/10 hover:bg-white/20 text-white text-xs font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Desc Size */}
                <div className="space-y-1">
                  <span className="text-[11px] font-semibold text-slate-300 block">Desc Size</span>
                  <div className="flex items-center justify-between bg-white/5 p-1 rounded-lg border border-white/10">
                    <button
                      type="button"
                      onClick={() => setDescriptionSize((s) => Math.max(24, s - 2))}
                      className="h-6 w-6 rounded bg-white/10 hover:bg-white/20 text-white text-xs font-bold"
                    >
                      −
                    </button>
                    <span className="text-[11px] font-bold text-[#F3C74A]">{descriptionSize}px</span>
                    <button
                      type="button"
                      onClick={() => setDescriptionSize((s) => Math.min(80, s + 2))}
                      className="h-6 w-6 rounded bg-white/10 hover:bg-white/20 text-white text-xs font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Gap */}
                <div className="space-y-1">
                  <span className="text-[11px] font-semibold text-slate-300 block">Gap</span>
                  <div className="flex items-center justify-between bg-white/5 p-1 rounded-lg border border-white/10">
                    <button
                      type="button"
                      onClick={() => setGap((g) => Math.max(10, g - 2))}
                      className="h-6 w-6 rounded bg-white/10 hover:bg-white/20 text-white text-xs font-bold"
                    >
                      −
                    </button>
                    <span className="text-[11px] font-bold text-[#F3C74A]">{gap}px</span>
                    <button
                      type="button"
                      onClick={() => setGap((g) => Math.min(60, g + 2))}
                      className="h-6 w-6 rounded bg-white/10 hover:bg-white/20 text-white text-xs font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              {/* Image Pan & Zoom Controls */}
              <div className="space-y-2 pt-2 border-t border-white/10">
                <span className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                  <Sliders className="h-3.5 w-3.5 text-blue-400" />
                  Photo Crop & Positioning
                </span>
                <div className="grid grid-cols-3 gap-2 text-[10px] text-slate-300">
                  <label className="space-y-1">
                    <span>Zoom: {crop.zoom.toFixed(2)}x</span>
                    <input
                      type="range"
                      min="1"
                      max="2"
                      step="0.05"
                      value={crop.zoom}
                      onChange={(e) => setCrop({ ...crop, zoom: parseFloat(e.target.value) })}
                      className="w-full accent-red-500 h-1 bg-white/20 rounded"
                    />
                  </label>
                  <label className="space-y-1">
                    <span>Pan X: {crop.x}%</span>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={crop.x}
                      onChange={(e) => setCrop({ ...crop, x: parseInt(e.target.value, 10) })}
                      className="w-full accent-blue-500 h-1 bg-white/20 rounded"
                    />
                  </label>
                  <label className="space-y-1">
                    <span>Pan Y: {crop.y}%</span>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={crop.y}
                      onChange={(e) => setCrop({ ...crop, y: parseInt(e.target.value, 10) })}
                      className="w-full accent-yellow-500 h-1 bg-white/20 rounded"
                    />
                  </label>
                </div>
              </div>

              {/* Reporter Details on Card */}
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-300">Reporter Name</label>
                  <Input
                    type="text"
                    value={reporterName}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setReporterName(e.target.value)}
                    className="h-8 text-xs bg-slate-900 border-white/15 text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-300">Designation</label>
                  <Input
                    type="text"
                    value={reporterDesignation}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setReporterDesignation(e.target.value)}
                    className="h-8 text-xs bg-slate-900 border-white/15 text-white"
                  />
                </div>
              </div>

              {/* Card Color Pickers */}
              <div className="space-y-2 pt-2 border-t border-white/10">
                <span className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                  <Palette className="h-3.5 w-3.5 text-[#F3C74A]" />
                  Custom Color Palette
                </span>
                <div className="grid grid-cols-4 gap-2">
                  <div className="space-y-1">
                    <label className="text-[9px] text-slate-400 uppercase font-bold">Title</label>
                    <input
                      type="color"
                      value={titleColor}
                      onChange={(e) => setTitleColor(e.target.value)}
                      className="w-full h-7 rounded border border-white/20 bg-transparent cursor-pointer"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] text-slate-400 uppercase font-bold">Highlight</label>
                    <input
                      type="color"
                      value={highlightColor}
                      onChange={(e) => setHighlightColor(e.target.value)}
                      className="w-full h-7 rounded border border-white/20 bg-transparent cursor-pointer"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] text-slate-400 uppercase font-bold">Text</label>
                    <input
                      type="color"
                      value={textColor}
                      onChange={(e) => setTextColor(e.target.value)}
                      className="w-full h-7 rounded border border-white/20 bg-transparent cursor-pointer"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] text-slate-400 uppercase font-bold">Accent</label>
                    <input
                      type="color"
                      value={accentColor}
                      onChange={(e) => setAccentColor(e.target.value)}
                      className="w-full h-7 rounded border border-white/20 bg-transparent cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Confirmation Modal: Submit for Review */}
      <ConfirmModal
        isOpen={isSubmitModalOpen}
        onClose={() => setIsSubmitModalOpen(false)}
        onConfirm={async () => {
          setIsSubmitModalOpen(false);
          await handleSave(true, false);
        }}
        isLoading={isSubmitting}
        title="Submit Article for Editorial Review"
        description={
          <div className="space-y-2">
            <p>
              Are you sure you want to submit <strong className="text-white">&quot;{title}&quot;</strong> for editorial review?
            </p>
            <p className="text-slate-400">
              The editorial team will verify your story before approving and publishing it to regional readers.
            </p>
          </div>
        }
        confirmText="Yes, Submit Story"
        cancelText="Keep Editing"
        variant="primary"
        icon="send"
      />

      {/* Confirmation Modal: Direct Publish */}
      <ConfirmModal
        isOpen={isPublishModalOpen}
        onClose={() => setIsPublishModalOpen(false)}
        onConfirm={async () => {
          setIsPublishModalOpen(false);
          await handleSave(false, true);
        }}
        isLoading={isApproving}
        title="Approve & Publish Story Live"
        description={
          <div className="space-y-2">
            <p>
              Are you sure you want to publish <strong className="text-white">&quot;{title}&quot;</strong> live immediately?
            </p>
            <div className={`p-2.5 rounded-xl border text-xs font-semibold ${
              isBreaking
                ? 'bg-red-950/40 border-red-500/30 text-yellow-300'
                : 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300'
            }`}>
              {isBreaking
                ? '🔥 Breaking News: Story will display on the top breaking news ticker.'
                : '✓ Standard Live Publication'}
            </div>
          </div>
        }
        confirmText="Publish Live Now"
        cancelText="Cancel"
        variant="success"
        icon="publish"
      />
    </div>
  );
};
