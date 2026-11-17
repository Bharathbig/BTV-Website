import * as React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useGetArticleBySlugQuery } from '@/store/apiSlice';
import { renderCardToCanvas, downloadCanvas } from '@/utils/cardRenderer';
import {
  Flame,
  User,
  CheckCircle,
  Copy,
  ChevronLeft,
  Calendar,
  Share2,
  Download,
  Sparkles,
  MapPin,
  X,
  MessageCircle,
} from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

export const ArticleReadPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { data: article, isLoading, isError } = useGetArticleBySlugQuery(slug || '', {
    skip: !slug,
  });

  const [showCardModal, setShowCardModal] = React.useState(false);
  const cardCanvasRef = React.useRef<HTMLCanvasElement | null>(null);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Article link copied to clipboard!');
  };

  const handleShareWhatsApp = () => {
    if (!article) return;
    const text = encodeURIComponent(`*${article.title}*\n\nRead full story on BTV Media:\n${window.location.href}`);
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  const formatFullDate = (isoString: string) => {
    try {
      return format(new Date(isoString), 'dd MMMM yyyy, hh:mm a');
    } catch (_e) {
      return isoString;
    }
  };

  const coverUrl =
    article?.coverImageUrl ||
    (article?.coverImageId ? `/api/v1/public/images/${article.coverImageId}` : null);

  // Render 9:16 Card on modal open
  React.useEffect(() => {
    if (showCardModal && cardCanvasRef.current && article) {
      renderCardToCanvas(cardCanvasRef.current, {
        title: article.title,
        description: article.summary || article.sanitizedContent.replace(/<[^>]+>/g, '').slice(0, 500),
        imageUrl: coverUrl,
        reporterName: article.authorName,
        reporterDesignation: 'BTV Media',
        language: (article.languageCode as 'te' | 'en') || 'te',
        publishedDate: article.publishedAt,
      });
    }
  }, [showCardModal, article, coverUrl]);

  const handleDownloadCard = () => {
    if (!cardCanvasRef.current || !article) return;
    const safeTitle = (article.title || 'btv-card').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    downloadCanvas(cardCanvasRef.current, `${safeTitle}-card.png`, 'png');
    toast.success('Card downloaded as high-res PNG!');
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-4xl space-y-6">
        <div className="h-6 w-32 rounded-xl bg-white/5 animate-pulse" />
        <div className="h-12 w-full rounded-2xl bg-white/5 animate-pulse" />
        <div className="h-6 w-72 rounded-xl bg-white/5 animate-pulse" />
        <div className="h-96 w-full rounded-3xl bg-white/5 animate-pulse" />
      </div>
    );
  }

  if (isError || !article) {
    return (
      <div className="container mx-auto px-4 py-20 text-center max-w-md">
        <div className="p-8 rounded-3xl bg-[#0D1635]/80 border border-white/15 space-y-4 shadow-2xl">
          <h2 className="text-xl font-bold text-white">Story Not Found</h2>
          <p className="text-xs text-slate-400">
            The story you are looking for may have been removed, archived, or the link has changed.
          </p>
          <Link
            to="/"
            className="inline-block px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold shadow-lg"
          >
            Return to Homepage
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl space-y-6">
      {/* Back button */}
      <div>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-300 hover:text-white border border-white/10 transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Back to Feed</span>
        </Link>
      </div>

      {/* Main Glass Article Container */}
      <article className="rounded-3xl bg-[#0D1635]/85 backdrop-blur-2xl border border-white/15 p-6 sm:p-10 shadow-2xl space-y-6">
        {/* Badges Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <Link
              to={`/?category=${article.categorySlug}`}
              className="px-3 py-1 rounded-lg bg-red-600/20 text-red-400 text-xs font-bold border border-red-500/30"
            >
              {article.categoryName} ({article.categoryNameTe})
            </Link>

            <Link
              to={`/?locality=${article.localitySlug}`}
              className="flex items-center gap-1 px-3 py-1 rounded-lg bg-white/5 text-slate-300 text-xs font-medium border border-white/10 hover:border-white/20"
            >
              <MapPin className="h-3 w-3 text-red-400" />
              <span>{article.localityName} ({article.localityNameTe})</span>
            </Link>

            {article.breaking && (
              <span className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-600 text-white text-[11px] font-black uppercase tracking-wider animate-pulse">
                <Flame className="h-3 w-3 text-yellow-300" />
                Breaking
              </span>
            )}
          </div>

          {/* 9:16 Card View Button */}
          <button
            type="button"
            onClick={() => setShowCardModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white text-xs font-bold shadow-lg shadow-red-900/40 transition-all transform hover:-translate-y-0.5"
          >
            <Sparkles className="h-3.5 w-3.5 text-yellow-300" />
            <span>View 9:16 News Card</span>
          </button>
        </div>

        {/* Title */}
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white leading-tight font-sans">
          {article.title}
        </h1>

        {/* Reporter Byline & Metadata */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-y border-white/10 text-xs text-slate-400">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-red-600 to-blue-600 flex items-center justify-center font-bold text-white text-sm shadow">
              🎙
            </div>
            <div>
              <p className="font-bold text-white text-sm">{article.authorName}</p>
              <p className="text-[11px] text-red-400 font-semibold">BTV Verified Bureau</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-slate-400" />
            <span>{formatFullDate(article.publishedAt)}</span>
          </div>
        </div>

        {/* Cover Photo */}
        {coverUrl && (
          <div className="rounded-2xl overflow-hidden aspect-video border border-white/15 bg-black shadow-xl">
            <img src={coverUrl} alt={article.title} className="w-full h-full object-cover" />
          </div>
        )}

        {/* Article Summary Lead */}
        {article.summary && (
          <p className="text-sm sm:text-base text-red-200/90 font-medium leading-relaxed italic border-l-4 border-red-500 pl-4 py-1 bg-red-950/20 rounded-r-xl">
            {article.summary}
          </p>
        )}

        {/* Sanitized Rich Text Body */}
        <div
          className="tiptap-content text-slate-200 text-sm sm:text-base leading-relaxed space-y-4 pt-2 font-telugu"
          dangerouslySetInnerHTML={{ __html: article.sanitizedContent }}
        />

        {/* Share & Actions Bar */}
        <div className="pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
            <Share2 className="h-4 w-4" />
            <span>Share Story:</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShareWhatsApp}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>WhatsApp</span>
            </button>

            <button
              type="button"
              onClick={handleCopyLink}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/15 transition-all"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>Copy Link</span>
            </button>
          </div>
        </div>
      </article>

      {/* 9:16 Card Modal */}
      {showCardModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-sm rounded-3xl bg-[#0D1635] border border-white/20 p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2 text-white font-bold text-sm">
                <Sparkles className="h-4 w-4 text-red-500" />
                <span>9:16 Social News Card</span>
              </div>
              <button
                type="button"
                onClick={() => setShowCardModal(false)}
                className="p-1 rounded-lg bg-white/5 hover:bg-white/15 text-slate-400 hover:text-white"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="relative mx-auto w-full aspect-[9/16] rounded-2xl overflow-hidden border border-white/20 bg-black shadow-xl">
              <canvas ref={cardCanvasRef} className="w-full h-full object-contain block" />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => setShowCardModal(false)}
                className="px-3.5 py-2 rounded-xl bg-white/5 text-slate-300 text-xs font-semibold"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handleDownloadCard}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold shadow-lg"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download PNG</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
