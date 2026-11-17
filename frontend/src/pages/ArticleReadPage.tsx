import * as React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useGetArticleBySlugQuery } from '@/store/apiSlice';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Flame,
  User,
  CheckCircle,
  Copy,
  ChevronLeft,
  Calendar,
  MessageCircle,
} from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

export const ArticleReadPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { data: article, isLoading, isError } = useGetArticleBySlugQuery(slug || '', {
    skip: !slug,
  });

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Article link copied to clipboard!');
  };

  const handleShareWhatsApp = () => {
    if (!article) return;
    const text = encodeURIComponent(`${article.title}\n\nRead more at: ${window.location.href}`);
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  const formatFullDate = (isoString: string) => {
    try {
      return format(new Date(isoString), 'dd MMMM yyyy, hh:mm a');
    } catch (_e) {
      return isoString;
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl space-y-6">
        <Skeleton className="h-6 w-32 rounded-md" />
        <Skeleton className="h-12 w-full rounded-md" />
        <Skeleton className="h-6 w-72 rounded-md" />
        <Skeleton className="h-96 w-full rounded-xl" />
        <div className="space-y-4 pt-4">
          <Skeleton className="h-6 w-full rounded-md" />
          <Skeleton className="h-6 w-full rounded-md" />
          <Skeleton className="h-6 w-4/5 rounded-md" />
        </div>
      </div>
    );
  }

  if (isError || !article) {
    return (
      <div className="container mx-auto px-4 py-16 text-center max-w-md">
        <h2 className="text-2xl font-bold text-gray-800">Article Not Found</h2>
        <p className="mt-2 text-sm text-gray-500">
          The story you are looking for may have been removed or the link is incorrect.
        </p>
        <Link to="/" className="mt-6 inline-block">
          <Button className="bg-red-600 hover:bg-red-700 text-xs text-white">
            Return to Homepage
          </Button>
        </Link>
      </div>
    );
  }

  const coverUrl =
    article.coverImageUrl ||
    (article.coverImageId ? `/api/v1/public/images/${article.coverImageId}` : null);

  return (
    <article className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Back button */}
      <div className="mb-6">
        <Link to="/">
          <Button
            variant="ghost"
            size="sm"
            className="text-gray-600 hover:text-red-600 hover:bg-red-50 gap-1 text-xs -ml-2"
          >
            <ChevronLeft className="h-4 w-4" />
            Back to Home
          </Button>
        </Link>
      </div>

      {/* Badges Bar */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <Link to={`/?category=${article.categorySlug}`}>
          <Badge className="bg-red-600 text-white hover:bg-red-700 text-xs px-2.5 py-0.5">
            {article.categoryName} ({article.categoryNameTe})
          </Badge>
        </Link>
        <Link to={`/?locality=${article.localitySlug}`}>
          <Badge variant="outline" className="border-gray-300 text-gray-700 bg-white hover:bg-gray-100 text-xs">
            {article.localityName}
          </Badge>
        </Link>
        <Badge variant="secondary" className="text-[11px] font-sans">
          {article.languageCode.toUpperCase()}
        </Badge>
        {article.breaking && (
          <Badge className="bg-red-700 text-white text-xs flex items-center gap-1 animate-pulse">
            <Flame className="h-3 w-3 fill-yellow-300 text-yellow-300" />
            BREAKING
          </Badge>
        )}
      </div>

      {/* Main Title (in Telugu) */}
      <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-gray-900 leading-snug sm:leading-tight mb-4 font-telugu">
        {article.title}
      </h1>

      {/* Metadata & Social share */}
      <div className="flex flex-wrap items-center justify-between gap-4 py-4 mb-6 border-y border-gray-200 text-xs text-gray-600">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-1.5 font-medium text-gray-800">
            <User className="h-4 w-4 text-red-600" />
            <span>Reporter: <strong>{article.authorName}</strong></span>
          </div>

          {article.editorName && (
            <div className="flex items-center gap-1.5 text-gray-600">
              <CheckCircle className="h-4 w-4 text-emerald-600" />
              <span>Editorial Desk: {article.editorName}</span>
            </div>
          )}

          <div className="flex items-center gap-1.5 font-sans text-gray-500">
            <Calendar className="h-4 w-4 text-gray-400" />
            <span>{formatFullDate(article.publishedAt)}</span>
          </div>
        </div>

        {/* Share buttons */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleShareWhatsApp}
            className="h-8 gap-1 text-xs text-emerald-700 border-emerald-300 hover:bg-emerald-50"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            WhatsApp
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopyLink}
            className="h-8 gap-1 text-xs text-gray-700 hover:bg-gray-100"
          >
            <Copy className="h-3.5 w-3.5" />
            Copy Link
          </Button>
        </div>
      </div>

      {/* Cover Image */}
      {coverUrl && (
        <figure className="mb-8 rounded-2xl overflow-hidden border border-gray-200 bg-gray-900 shadow-md">
          <img
            src={coverUrl}
            alt={article.title}
            className="w-full max-h-[500px] object-cover"
          />
        </figure>
      )}

      {/* Summary Highlight Box */}
      {article.summary && (
        <div className="p-4 mb-8 rounded-xl bg-red-50/60 border-l-4 border-red-600 text-gray-800 font-medium text-base leading-relaxed font-telugu">
          {article.summary}
        </div>
      )}

      {/* Sanitized Rich Text Article Content */}
      <div
        className="prose prose-lg max-w-none text-gray-900 leading-relaxed font-telugu"
        dangerouslySetInnerHTML={{ __html: article.sanitizedContent }}
      />
    </article>
  );
};
