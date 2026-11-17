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
    <div className="container mx-auto px-4 py-6">
      {/* Active Filter Bar (if filters active) */}
      {(locality || category || q) && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50/60 p-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-red-900">Active Filters:</span>
            {locality && (
              <Badge variant="outline" className="bg-white text-xs border-red-300 text-red-800">
                Region: {currentLocality ? `${currentLocality.name} (${currentLocality.nameTe})` : locality}
              </Badge>
            )}
            {category && (
              <Badge variant="outline" className="bg-white text-xs border-red-300 text-red-800">
                Category: {category}
              </Badge>
            )}
            {q && (
              <Badge variant="outline" className="bg-white text-xs border-red-300 text-red-800">
                Search: &quot;{q}&quot;
              </Badge>
            )}
            <span className="text-xs text-gray-600">({totalElements} results)</span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="h-7 text-xs text-red-700 hover:bg-red-100 gap-1"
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
            <Skeleton className="h-96 lg:col-span-8 rounded-xl" />
            <div className="lg:col-span-4 space-y-4">
              <Skeleton className="h-28 rounded-xl" />
              <Skeleton className="h-28 rounded-xl" />
              <Skeleton className="h-28 rounded-xl" />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-72 rounded-xl" />
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && articles.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center bg-white rounded-2xl border border-gray-200 shadow-xs my-8">
          <div className="rounded-full bg-red-50 p-4 text-red-600 mb-3">
            <Newspaper className="h-10 w-10" />
          </div>
          <h3 className="text-lg font-bold text-gray-800">No news articles found</h3>
          <p className="mt-1 text-sm text-gray-500 max-w-md">
            There are currently no published articles matching your selected criteria. Try exploring other localities or categories.
          </p>
          {(locality || category || q) && (
            <Button onClick={clearFilters} className="mt-4 bg-red-600 hover:bg-red-700 text-xs text-white">
              Browse All News
            </Button>
          )}
        </div>
      )}

      {/* Content Feed */}
      {!isLoading && articles.length > 0 && (
        <div className="space-y-8">
          {/* Top Featured Headline Story (if on page 0 and no search query) */}
          {featuredArticle && page === 0 && !q && (
            <section className="group overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-md hover:shadow-lg transition-all">
              <Link to={`/article/${featuredArticle.slug}`} className="grid grid-cols-1 lg:grid-cols-12">
                {/* Featured Cover Image */}
                <div className="lg:col-span-7 relative aspect-video lg:aspect-auto overflow-hidden bg-gray-900 min-h-[300px]">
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
                          'https://placehold.co/1200x675/e2e8f0/475569?text=BTV+News';
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-linear-to-tr from-red-950 to-gray-900 text-white/40">
                      <Newspaper className="h-20 w-20" />
                    </div>
                  )}
                  {featuredArticle.breaking && (
                    <div className="absolute top-4 left-4">
                      <span className="flex items-center gap-1.5 rounded-md bg-red-600 px-3 py-1 text-xs font-bold text-white shadow-md animate-pulse">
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
                      <Badge variant="outline" className="border-red-500 text-red-700 bg-red-50 font-medium">
                        {featuredArticle.categoryName} ({featuredArticle.categoryNameTe})
                      </Badge>
                      <Badge variant="secondary" className="text-gray-700">
                        {featuredArticle.localityName}
                      </Badge>
                      <Badge variant="outline" className="text-[10px] uppercase font-sans">
                        {featuredArticle.languageCode}
                      </Badge>
                    </div>

                    <h2 className="text-2xl lg:text-3xl font-extrabold text-gray-900 group-hover:text-red-600 transition-colors leading-snug font-telugu">
                      {featuredArticle.title}
                    </h2>

                    <p className="text-sm lg:text-base text-gray-600 line-clamp-3 leading-relaxed font-telugu">
                      {featuredArticle.summary}
                    </p>
                  </div>

                  <div className="pt-6 mt-6 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                    <span className="flex items-center gap-1 font-medium text-gray-700">
                      <User className="h-3.5 w-3.5 text-gray-400" />
                      {featuredArticle.authorName}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-gray-400" />
                      {formatArticleDate(featuredArticle.publishedAt)}
                    </span>
                  </div>
                </div>
              </Link>
            </section>
          )}

          {/* Grid of Articles */}
          <section>
            <div className="flex items-center justify-between mb-4 border-b border-gray-200 pb-2">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <span className="h-5 w-1.5 rounded-full bg-red-600 inline-block" />
                {q
                  ? `Search Results for "${q}"`
                  : page === 0 && !category && !locality
                  ? 'Latest Stories'
                  : 'Published Articles'}
              </h3>
              <span className="text-xs text-gray-500 font-sans">
                {totalElements} articles
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {(page === 0 && !q ? gridArticles : articles).map((article) => (
                <article
                  key={article.id}
                  className="group flex flex-col rounded-xl border border-gray-200 bg-white overflow-hidden shadow-xs hover:shadow-md transition-all duration-200 hover:-translate-y-0.5"
                >
                  <Link to={`/article/${article.slug}`} className="flex flex-col h-full">
                    {/* Thumbnail */}
                    <div className="relative aspect-video w-full overflow-hidden bg-gray-100">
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
                              'https://placehold.co/600x338/e2e8f0/475569?text=BTV+News';
                          }}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-400">
                          <Newspaper className="h-10 w-10 opacity-30" />
                        </div>
                      )}
                      {article.breaking && (
                        <div className="absolute top-2 left-2">
                          <Badge className="bg-red-600 text-white text-[10px] font-bold shadow-xs flex items-center gap-1">
                            <Flame className="h-3 w-3 fill-yellow-300 text-yellow-300" />
                            BREAKING
                          </Badge>
                        </div>
                      )}
                      <div className="absolute bottom-2 left-2 flex items-center gap-1.5">
                        <span className="bg-black/70 backdrop-blur-xs text-white text-[10px] px-2 py-0.5 rounded font-medium">
                          {article.categoryName}
                        </span>
                        <span className="bg-black/60 backdrop-blur-xs text-gray-200 text-[10px] px-2 py-0.5 rounded">
                          {article.localityName}
                        </span>
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div className="space-y-2">
                        <h4 className="font-bold text-gray-900 group-hover:text-red-600 transition-colors line-clamp-2 leading-snug font-telugu text-base">
                          {article.title}
                        </h4>
                        <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed font-telugu">
                          {article.summary}
                        </p>
                      </div>

                      <div className="pt-4 mt-3 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500">
                        <span className="flex items-center gap-1 font-medium text-gray-700">
                          <User className="h-3 w-3 text-gray-400" />
                          {article.authorName}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3 text-gray-400" />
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
            <div className="flex items-center justify-center gap-2 pt-8 pb-4">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 0}
                onClick={() => handlePageChange(page - 1)}
                className="gap-1 text-xs"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>

              <span className="px-4 text-xs font-semibold text-gray-700">
                Page {page + 1} of {totalPages}
              </span>

              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages - 1}
                onClick={() => handlePageChange(page + 1)}
                className="gap-1 text-xs"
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
