import * as React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useGetPublicArticlesQuery, useGetLocalitiesQuery } from '@/store/apiSlice';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Flame,
  Clock,
  User,
  ChevronLeft,
  ChevronRight,
  FilterX,
  Newspaper,
  Sparkles,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export const HomePage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const locality = searchParams.get('locality') || undefined;
  const category = searchParams.get('category') || undefined;
  const q = searchParams.get('q') || undefined;
  const page = parseInt(searchParams.get('page') || '0', 10);

  const { data: localities } = useGetLocalitiesQuery();
  const currentLocality = localities?.find((l) => l.slug === locality);

  const { data, isLoading } = useGetPublicArticlesQuery({
    locality,
    category,
    q,
    page,
    size: 10,
  });

  const clearFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  const handlePageChange = (newPage: number) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set('page', String(newPage));
    setSearchParams(newParams);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const articles = data?.content || [];
  const totalPages = data?.totalPages || 0;
  const totalElements = data?.totalElements || 0;

  // Format date helper
  const formatArticleDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return formatDistanceToNow(date, { addSuffix: true });
    } catch (_e) {
      return isoString;
    }
  };

  const featuredArticle = articles.length > 0 ? articles[0] : null;
  const gridArticles = articles.length > 0 ? articles.slice(1) : [];

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      {/* Active Filter Bar (if filters active) */}
      {(locality || category || q) && (
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-500/30 bg-red-950/40 backdrop-blur-xl p-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-red-300">Active Filters:</span>
            {locality && (
              <Badge variant="outline" className="bg-slate-900/90 text-xs border-red-500/40 text-[#F3C74A]">
                Region: {currentLocality ? `${currentLocality.name} (${currentLocality.nameTe})` : locality}
              </Badge>
            )}
            {category && (
              <Badge variant="outline" className="bg-slate-900/90 text-xs border-red-500/40 text-red-300">
                Category: {category}
              </Badge>
            )}
            {q && (
              <Badge variant="outline" className="bg-slate-900/90 text-xs border-red-500/40 text-white">
                Search: &quot;{q}&quot;
              </Badge>
            )}
            <span className="text-xs text-slate-400">({totalElements} results)</span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="h-7 text-xs text-red-300 hover:text-white hover:bg-red-900/40 gap-1 rounded-lg"
          >
            <FilterX className="h-3.5 w-3.5" />
            Clear Filters
          </Button>
        </div>
      )}

      {/* Loading Skeletons */}
      {isLoading && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <Skeleton className="h-96 lg:col-span-8 rounded-2xl bg-white/5" />
            <div className="lg:col-span-4 space-y-4">
              <Skeleton className="h-28 rounded-2xl bg-white/5" />
              <Skeleton className="h-28 rounded-2xl bg-white/5" />
              <Skeleton className="h-28 rounded-2xl bg-white/5" />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-72 rounded-2xl bg-white/5" />
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && articles.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center bg-[#0D1635]/80 backdrop-blur-xl rounded-2xl border border-white/15 shadow-xl my-8">
          <div className="rounded-full bg-red-950/60 border border-red-500/40 p-4 text-red-400 mb-3">
            <Newspaper className="h-10 w-10" />
          </div>
          <h3 className="text-lg font-bold text-white">No news articles found</h3>
          <p className="mt-1 text-xs text-slate-400 max-w-md">
            There are currently no published articles matching your selected criteria. Try exploring other localities or categories.
          </p>
          {(locality || category || q) && (
            <Button onClick={clearFilters} className="mt-4 bg-red-600 hover:bg-red-500 text-xs text-white font-bold rounded-xl">
              Browse All News
            </Button>
          )}
        </div>
      )}

      {/* Content Feed */}
      {!isLoading && articles.length > 0 && (
        <div className="space-y-10">
          {/* Top Featured Headline Story */}
          {featuredArticle && page === 0 && !q && (
            <section className="group overflow-hidden rounded-2xl border border-white/15 bg-[#0D1635]/80 backdrop-blur-xl shadow-2xl hover:border-white/30 transition-all duration-300">
              <Link to={`/article/${featuredArticle.slug}`} className="grid grid-cols-1 lg:grid-cols-12">
                {/* Featured Cover Image */}
                <div className="lg:col-span-7 relative aspect-video lg:aspect-auto overflow-hidden bg-black min-h-[320px]">
                  {featuredArticle.coverImageUrl || featuredArticle.coverImageId ? (
                    <img
                      src={
                        featuredArticle.coverImageUrl ||
                        `/api/v1/public/images/${featuredArticle.coverImageId}`
                      }
                      alt={featuredArticle.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          'https://placehold.co/1200x675/070d24/ffffff?text=BTV+Media';
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-tr from-red-950 to-slate-900 text-white/40">
                      <Newspaper className="h-20 w-20" />
                    </div>
                  )}
                  {featuredArticle.breaking && (
                    <div className="absolute top-4 left-4">
                      <span className="flex items-center gap-1.5 rounded-full bg-red-600 px-3.5 py-1 text-xs font-black text-white shadow-lg shadow-red-950/60 animate-pulse">
                        <Flame className="h-4 w-4 fill-yellow-300 text-yellow-300" />
                        BREAKING NEWS
                      </span>
                    </div>
                  )}
                </div>

                {/* Featured Text Content */}
                <div className="lg:col-span-5 p-6 lg:p-8 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge className="bg-red-600 text-white font-bold text-xs">
                        {featuredArticle.categoryName} ({featuredArticle.categoryNameTe})
                      </Badge>
                      <Badge variant="outline" className="border-white/20 text-[#F3C74A] bg-white/5 font-semibold text-xs">
                        {featuredArticle.localityName}
                      </Badge>
                      <Badge variant="outline" className="text-[10px] uppercase font-sans border-white/15 text-slate-400">
                        {featuredArticle.languageCode}
                      </Badge>
                    </div>

                    <h2 className="text-2xl lg:text-3xl font-black text-white group-hover:text-red-400 transition-colors leading-snug font-telugu">
                      {featuredArticle.title}
                    </h2>

                    <p className="text-sm lg:text-base text-slate-300 line-clamp-3 leading-relaxed font-telugu">
                      {featuredArticle.summary}
                    </p>
                  </div>

                  <div className="pt-6 mt-6 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
                    <span className="flex items-center gap-1.5 font-medium text-slate-200">
                      <User className="h-3.5 w-3.5 text-red-400" />
                      {featuredArticle.authorName}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-slate-500" />
                      {formatArticleDate(featuredArticle.publishedAt)}
                    </span>
                  </div>
                </div>
              </Link>
            </section>
          )}

          {/* Grid of Articles */}
          <section>
            <div className="flex items-center justify-between mb-6 border-b border-white/10 pb-3">
              <h3 className="text-lg font-black text-white flex items-center gap-2">
                <span className="h-5 w-1.5 rounded-full bg-red-600 inline-block" />
                <span>
                  {q
                    ? `Search Results for "${q}"`
                    : page === 0 && !category && !locality
                    ? 'Latest Regional Stories'
                    : 'Published Articles'}
                </span>
              </h3>
              <span className="text-xs text-slate-400 font-sans">
                {totalElements} articles
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {(page === 0 && !q ? gridArticles : articles).map((article) => (
                <article
                  key={article.id}
                  className="group flex flex-col rounded-2xl border border-white/15 bg-[#0D1635]/80 backdrop-blur-xl overflow-hidden shadow-xl hover:shadow-2xl hover:border-white/30 transition-all duration-300 hover:-translate-y-1"
                >
                  <Link to={`/article/${article.slug}`} className="flex flex-col h-full">
                    {/* Thumbnail */}
                    <div className="relative aspect-video w-full overflow-hidden bg-black">
                      {article.coverImageUrl || article.coverImageId ? (
                        <img
                          src={
                            article.coverImageUrl ||
                            `/api/v1/public/images/${article.coverImageId}`
                          }
                          alt={article.title}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src =
                              'https://placehold.co/600x338/070d24/ffffff?text=BTV+Media';
                          }}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-white/5 text-slate-500">
                          <Newspaper className="h-10 w-10 opacity-30" />
                        </div>
                      )}
                      {article.breaking && (
                        <div className="absolute top-2 left-2">
                          <Badge className="bg-red-600 text-white text-[10px] font-bold shadow-md flex items-center gap-1">
                            <Flame className="h-3 w-3 fill-yellow-300 text-yellow-300" />
                            BREAKING
                          </Badge>
                        </div>
                      )}
                      <div className="absolute bottom-2 left-2 flex items-center gap-1.5">
                        <span className="bg-black/80 backdrop-blur-md text-white text-[10px] px-2 py-0.5 rounded-md font-bold">
                          {article.categoryName}
                        </span>
                        <span className="bg-black/70 backdrop-blur-md text-[#F3C74A] text-[10px] px-2 py-0.5 rounded-md font-semibold">
                          {article.localityName}
                        </span>
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div className="space-y-2">
                        <h4 className="font-bold text-white group-hover:text-red-400 transition-colors line-clamp-2 leading-snug font-telugu text-base">
                          {article.title}
                        </h4>
                        <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed font-telugu">
                          {article.summary}
                        </p>
                      </div>

                      <div className="pt-4 mt-4 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400">
                        <span className="flex items-center gap-1 font-medium text-slate-200">
                          <User className="h-3 w-3 text-red-400" />
                          {article.authorName}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3 text-slate-500" />
                          {formatArticleDate(article.publishedAt)}
                        </span>
                      </div>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          </section>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-8 pb-4">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 0}
                onClick={() => handlePageChange(page - 1)}
                className="gap-1 text-xs border-white/15 text-slate-200 bg-white/5 hover:bg-white/10 rounded-xl"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>

              <span className="px-4 text-xs font-semibold text-slate-300 font-sans">
                Page {page + 1} of {totalPages}
              </span>

              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages - 1}
                onClick={() => handlePageChange(page + 1)}
                className="gap-1 text-xs border-white/15 text-slate-200 bg-white/5 hover:bg-white/10 rounded-xl"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
