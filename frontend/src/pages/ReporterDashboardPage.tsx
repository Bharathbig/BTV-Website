import * as React from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '@/store/store';
import {
  useGetReporterArticlesQuery,
  useSubmitArticleMutation,
  useWithdrawArticleMutation,
  useGetLocalitiesQuery,
} from '@/store/apiSlice';
import { ArticleStatus } from '@/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import {
  PlusCircle,
  AlertTriangle,
  Send,
  Undo2,
  Eye,
  Edit,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Newspaper,
  PenTool,
  Sparkles,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';

export const ReporterDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
  const { data: localities } = useGetLocalitiesQuery();

  const [selectedStatus, setSelectedStatus] = React.useState<ArticleStatus | ''>('');
  const [page, setPage] = React.useState(0);

  // Restrict to reporters and admins
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user?.role !== 'ROLE_REPORTER' && user?.role !== 'ROLE_ADMIN') {
    return <Navigate to="/" replace />;
  }

  const { data, isLoading } = useGetReporterArticlesQuery({
    status: selectedStatus,
    page,
    size: 10,
  });

  const [submitArticle, { isLoading: isSubmitting }] = useSubmitArticleMutation();
  const [withdrawArticle, { isLoading: isWithdrawing }] = useWithdrawArticleMutation();

  const articles = data?.content || [];
  const totalPages = data?.totalPages || 0;
  const totalElements = data?.totalElements || 0;

  const assignedLocality = localities?.find((l) => l.id === user?.assignedLocalityId);

  const handleSubmitForReview = async (id: number) => {
    try {
      await submitArticle(id).unwrap();
      toast.success('Article submitted for editorial review!');
    } catch (err: unknown) {
      const errorMsg =
        (err as { data?: { detail?: string } })?.data?.detail ||
        'Failed to submit article for review.';
      toast.error(errorMsg);
    }
  };

  const handleWithdraw = async (id: number) => {
    try {
      await withdrawArticle(id).unwrap();
      toast.success('Article withdrawn back to Draft status.');
    } catch (err: unknown) {
      const errorMsg =
        (err as { data?: { detail?: string } })?.data?.detail ||
        'Failed to withdraw article.';
      toast.error(errorMsg);
    }
  };

  const renderStatusBadge = (status: ArticleStatus) => {
    switch (status) {
      case 'DRAFT':
        return <Badge className="bg-slate-800 text-slate-300 border border-white/10">Draft</Badge>;
      case 'PENDING_REVIEW':
        return <Badge className="bg-amber-950/80 text-amber-300 border border-amber-500/40">Pending Review</Badge>;
      case 'IN_REVIEW':
        return <Badge className="bg-blue-950/80 text-blue-300 border border-blue-500/40">In Review</Badge>;
      case 'CHANGES_REQUESTED':
        return <Badge className="bg-red-950/80 text-red-300 border border-red-500/40">Changes Requested</Badge>;
      case 'PUBLISHED':
        return <Badge className="bg-emerald-950/80 text-emerald-300 border border-emerald-500/40">Published Live</Badge>;
      case 'ARCHIVED':
        return <Badge variant="outline" className="border-white/20 text-slate-400">Archived</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      {/* Top Banner */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl bg-[#0D1635]/80 backdrop-blur-xl p-6 shadow-xl border border-white/15">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-red-950/60 border border-red-500/40 text-red-400">
              <PenTool className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black text-white">Reporter Studio</h1>
                <Badge className="bg-red-600 text-white text-[10px] font-bold">Field Journalist Portal</Badge>
              </div>
              <p className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                <span>Reporter: <strong className="text-slate-200">{user?.fullName}</strong> ({user?.email})</span>
                {assignedLocality && (
                  <span className="flex items-center gap-1 text-[#F3C74A] bg-amber-950/40 border border-amber-500/30 px-2 py-0.5 rounded-lg font-semibold">
                    <MapPin className="h-3 w-3" />
                    {assignedLocality.name} ({assignedLocality.nameTe})
                  </span>
                )}
              </p>
            </div>
          </div>
        </div>

        <Link to="/editor/new">
          <Button className="bg-red-600 hover:bg-red-500 text-white gap-2 text-xs font-bold shadow-lg shadow-red-950/60 rounded-xl h-10 px-4">
            <PlusCircle className="h-4 w-4" />
            <span>Write New Article & 9:16 Card</span>
          </Button>
        </Link>
      </div>

      {/* Tabs */}
      <div className="space-y-6">
        <Tabs
          value={selectedStatus}
          onValueChange={(val) => {
            setSelectedStatus(val as ArticleStatus | '');
            setPage(0);
          }}
        >
          <TabsList className="bg-[#0D1635]/80 border border-white/15 p-1 flex-wrap h-auto gap-1 rounded-xl">
            <TabsTrigger value="" className="text-xs text-slate-300 data-[state=active]:bg-red-600 data-[state=active]:text-white">
              All Stories ({totalElements})
            </TabsTrigger>
            <TabsTrigger value="DRAFT" className="text-xs text-slate-300 data-[state=active]:bg-red-600 data-[state=active]:text-white">
              Drafts
            </TabsTrigger>
            <TabsTrigger value="PENDING_REVIEW" className="text-xs text-slate-300 data-[state=active]:bg-red-600 data-[state=active]:text-white">
              Pending Review
            </TabsTrigger>
            <TabsTrigger value="CHANGES_REQUESTED" className="text-xs text-slate-300 data-[state=active]:bg-red-600 data-[state=active]:text-white">
              Changes Requested
            </TabsTrigger>
            <TabsTrigger value="PUBLISHED" className="text-xs text-slate-300 data-[state=active]:bg-red-600 data-[state=active]:text-white">
              Published Live
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Loading state */}
        {isLoading && (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-20 w-full rounded-xl bg-white/5" />
            ))}
          </div>
        )}

        {/* Empty state */}
        {!isLoading && articles.length === 0 && (
          <div className="rounded-2xl border border-white/15 bg-[#0D1635]/80 p-12 text-center my-6 shadow-xl">
            <div className="mx-auto h-12 w-12 rounded-full bg-red-950/60 border border-red-500/40 flex items-center justify-center text-red-400 mb-3">
              <Newspaper className="h-6 w-6" />
            </div>
            <h3 className="text-base font-bold text-white">No stories found</h3>
            <p className="mt-1 text-xs text-slate-400">
              You haven&apos;t written any articles under this category yet.
            </p>
            <Link to="/editor/new" className="mt-4 inline-block">
              <Button size="sm" className="bg-red-600 hover:bg-red-500 text-xs text-white font-bold rounded-xl">
                Write Your First Story & 9:16 Card
              </Button>
            </Link>
          </div>
        )}

        {/* Articles Table */}
        {!isLoading && articles.length > 0 && (
          <div className="rounded-2xl border border-white/15 bg-[#0D1635]/80 shadow-2xl overflow-hidden backdrop-blur-xl">
            <Table>
              <TableHeader>
                <TableRow className="bg-white/5 border-b border-white/10">
                  <TableHead className="w-16 text-slate-300 font-bold">Cover</TableHead>
                  <TableHead className="text-slate-300 font-bold">Title & Category</TableHead>
                  <TableHead className="text-slate-300 font-bold">Status</TableHead>
                  <TableHead className="text-slate-300 font-bold">Last Updated</TableHead>
                  <TableHead className="text-right text-slate-300 font-bold">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-white/5">
                {articles.map((article) => (
                  <TableRow key={article.id} className="hover:bg-white/5 transition-colors">
                    {/* Thumbnail */}
                    <TableCell>
                      <div className="h-12 w-16 rounded-lg overflow-hidden bg-black/40 border border-white/10 flex items-center justify-center shrink-0">
                        {article.coverImageUrl || article.coverImageId ? (
                          <img
                            src={
                              article.coverImageUrl ||
                              `/api/v1/public/images/${article.coverImageId}`
                            }
                            alt=""
                            className="h-full w-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src =
                                'https://placehold.co/120x90/070d24/ffffff?text=BTV';
                            }}
                          />
                        ) : (
                          <Newspaper className="h-5 w-5 text-slate-500" />
                        )}
                      </div>
                    </TableCell>

                    {/* Title & Category */}
                    <TableCell className="max-w-md">
                      <div className="space-y-1">
                        <h4 className="font-bold text-sm text-white leading-snug line-clamp-1 font-telugu">
                          {article.title}
                        </h4>
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                          <span className="font-bold text-red-400">
                            {article.categoryName}
                          </span>
                          <span>•</span>
                          <span className="text-slate-300">{article.localityName}</span>
                          <span>•</span>
                          <span className="font-sans text-[11px] uppercase">
                            {article.languageCode}
                          </span>
                        </div>
                      </div>
                    </TableCell>

                    {/* Status */}
                    <TableCell>
                      <div className="space-y-1">
                        {renderStatusBadge(article.status)}
                        {article.status === 'CHANGES_REQUESTED' && (
                          <div className="flex items-center gap-1 text-[11px] text-amber-300 font-medium">
                            <AlertTriangle className="h-3 w-3 shrink-0 text-amber-400" />
                            <span>Action Needed</span>
                          </div>
                        )}
                      </div>
                    </TableCell>

                    {/* Updated At */}
                    <TableCell className="text-xs text-slate-400 whitespace-nowrap">
                      {article.updatedAt
                        ? formatDistanceToNow(new Date(article.updatedAt), { addSuffix: true })
                        : '-'}
                    </TableCell>

                    {/* Actions */}
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* Edit Button */}
                        {(article.status === 'DRAFT' ||
                          article.status === 'CHANGES_REQUESTED') && (
                          <Link to={`/editor/${article.id}`}>
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-8 gap-1 text-xs border-white/15 text-slate-200 bg-white/5 hover:bg-white/10"
                            >
                              <Edit className="h-3.5 w-3.5" />
                              Edit
                            </Button>
                          </Link>
                        )}

                        {/* Submit Button */}
                        {(article.status === 'DRAFT' ||
                          article.status === 'CHANGES_REQUESTED') && (
                          <Button
                            size="sm"
                            disabled={isSubmitting}
                            onClick={() => handleSubmitForReview(article.id)}
                            className="h-8 gap-1 text-xs bg-red-600 hover:bg-red-500 text-white font-bold"
                          >
                            <Send className="h-3.5 w-3.5" />
                            Submit
                          </Button>
                        )}

                        {/* Withdraw Button */}
                        {article.status === 'PENDING_REVIEW' && (
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={isWithdrawing}
                            onClick={() => handleWithdraw(article.id)}
                            className="h-8 gap-1 text-xs border-amber-500/40 text-amber-300 bg-amber-950/40 hover:bg-amber-900/60"
                          >
                            <Undo2 className="h-3.5 w-3.5" />
                            Withdraw
                          </Button>
                        )}

                        {/* View Live Story */}
                        {article.status === 'PUBLISHED' && (
                          <Link to={`/article/${article.slug}`}>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 gap-1 text-xs text-emerald-400 hover:bg-emerald-950/40"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              View Live
                            </Button>
                          </Link>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-6 py-4 border-t border-white/10 bg-white/5">
                <p className="text-xs text-slate-400">
                  Showing Page {page + 1} of {totalPages}
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 0}
                    onClick={() => setPage(page - 1)}
                    className="h-8 text-xs border-white/15 text-slate-200 bg-white/5"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= totalPages - 1}
                    onClick={() => setPage(page + 1)}
                    className="h-8 text-xs border-white/15 text-slate-200 bg-white/5"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
