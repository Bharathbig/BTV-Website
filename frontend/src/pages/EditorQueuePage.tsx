import * as React from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '@/store/store';
import {
  useGetEditorQueueQuery,
  useClaimArticleMutation,
  useApproveArticleMutation,
  useRejectArticleMutation,
  useArchiveArticleMutation,
  useUnarchiveArticleMutation,
  useDeleteArticleMutation,
  useUpdateArticleBreakingMutation,
  useGetLocalitiesQuery,
  useGetReporterArticleByIdQuery,
} from '@/store/apiSlice';
import { ArticleStatus, ArticleSummaryResponse } from '@/types';
import { groupLocalitiesByState, getStateDisplayName } from '@/utils/localityUtils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import {
  CheckSquare,
  Flame,
  Clock,
  User,
  MapPin,
  CheckCircle2,
  XCircle,
  Archive,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Trash2,
  History,
  Send,
  AlertCircle,
  Loader2,
  Newspaper,
  RotateCcw,
} from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';
import { toast } from 'sonner';

export const EditorQueuePage: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
  const { data: localities } = useGetLocalitiesQuery();
  const groupedLocalities = React.useMemo(() => groupLocalitiesByState(localities), [localities]);

  // Restrict to editors and admins
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user?.role !== 'ROLE_EDITOR' && user?.role !== 'ROLE_ADMIN') {
    return <Navigate to="/" replace />;
  }

  // Queue state
  const [statusFilter, setStatusFilter] = React.useState<ArticleStatus | ''>('PENDING_REVIEW');
  const [selectedLocalityId, setSelectedLocalityId] = React.useState<number | ''>('');
  const [page, setPage] = React.useState(0);

  // Drawer / Inspection state
  const [selectedArticleId, setSelectedArticleId] = React.useState<number | null>(null);
  const [isSheetOpen, setIsSheetOpen] = React.useState(false);
  const [isBreaking, setIsBreaking] = React.useState(false);

  // Request Changes Dialog state
  const [isRejectDialogOpen, setIsRejectDialogOpen] = React.useState(false);
  const [feedbackNotes, setFeedbackNotes] = React.useState('');

  // Confirmation Modals State
  const [isApproveModalOpen, setIsApproveModalOpen] = React.useState(false);
  const [articleToDelete, setArticleToDelete] = React.useState<{ id: number; title: string } | null>(null);
  const [breakingToRemove, setBreakingToRemove] = React.useState<{ id: number; title: string } | null>(null);

  // API Hooks
  const { data: queueData, isLoading, isFetching, refetch } = useGetEditorQueueQuery({
    status: statusFilter,
    localityId: selectedLocalityId ? Number(selectedLocalityId) : undefined,
    page,
    size: 10,
  });

  const { data: detailedArticle, isLoading: isLoadingDetail } = useGetReporterArticleByIdQuery(
    selectedArticleId!,
    { skip: !selectedArticleId }
  );

  const [claimArticle, { isLoading: isClaiming }] = useClaimArticleMutation();
  const [approveArticle, { isLoading: isApproving }] = useApproveArticleMutation();
  const [rejectArticle, { isLoading: isRejecting }] = useRejectArticleMutation();
  const [archiveArticle, { isLoading: isArchiving }] = useArchiveArticleMutation();
  const [unarchiveArticle, { isLoading: isUnarchiving }] = useUnarchiveArticleMutation();
  const [deleteArticle, { isLoading: isDeleting }] = useDeleteArticleMutation();
  const [updateArticleBreaking, { isLoading: isUpdatingBreaking }] = useUpdateArticleBreakingMutation();

  const articles = queueData?.content || [];
  const totalPages = queueData?.totalPages || 0;
  const totalElements = queueData?.totalElements || 0;

  const handleToggleBreaking = async (articleId: number, newBreaking: boolean) => {
    try {
      await updateArticleBreaking({ id: articleId, breaking: newBreaking }).unwrap();
      setIsBreaking(newBreaking);
      toast.success(
        newBreaking
          ? 'Article marked as BREAKING NEWS. Ticker updated!'
          : 'Breaking news tag removed successfully.'
      );
    } catch (err: unknown) {
      const errorMsg =
        (err as { data?: { detail?: string } })?.data?.detail ||
        'Failed to update breaking news status.';
      toast.error(errorMsg);
    }
  };

  const handleInspect = (article: ArticleSummaryResponse) => {
    setSelectedArticleId(article.id);
    setIsBreaking(article.breaking);
    setIsSheetOpen(true);
  };

  const handleClaim = async () => {
    if (!selectedArticleId) return;
    try {
      await claimArticle(selectedArticleId).unwrap();
      toast.success('Article claimed for editorial review!');
    } catch (err: unknown) {
      const errorMsg =
        (err as { data?: { detail?: string } })?.data?.detail ||
        'Failed to claim article.';
      toast.error(errorMsg);
    }
  };

  const handleApprove = async () => {
    if (!selectedArticleId) return;
    try {
      if (detailedArticle?.status === 'PENDING_REVIEW') {
        await claimArticle(selectedArticleId).unwrap();
      }
      await approveArticle({
        id: selectedArticleId,
        data: { breaking: isBreaking },
      }).unwrap();
      toast.success('Article approved and published live!');
      setIsApproveModalOpen(false);
      setIsSheetOpen(false);
    } catch (err: unknown) {
      const errorMsg =
        (err as { data?: { detail?: string } })?.data?.detail ||
        'Failed to approve article.';
      toast.error(errorMsg);
    }
  };

  const handleOpenRejectDialog = () => {
    setFeedbackNotes('');
    setIsRejectDialogOpen(true);
  };

  const handleConfirmReject = async () => {
    if (!selectedArticleId) return;
    if (!feedbackNotes.trim()) {
      toast.error('Please enter feedback notes explaining what revisions are needed.');
      return;
    }

    try {
      if (detailedArticle?.status === 'PENDING_REVIEW') {
        await claimArticle(selectedArticleId).unwrap();
      }
      await rejectArticle({
        id: selectedArticleId,
        data: { feedbackNotes: feedbackNotes.trim() },
      }).unwrap();
      toast.success('Revisions requested. Feedback sent to reporter.');
      setIsRejectDialogOpen(false);
      setIsSheetOpen(false);
    } catch (err: unknown) {
      const errorMsg =
        (err as { data?: { detail?: string } })?.data?.detail ||
        'Failed to request revisions.';
      toast.error(errorMsg);
    }
  };

  const handleToggleArchive = async (articleId: number, isArchived: boolean) => {
    try {
      if (isArchived) {
        await unarchiveArticle(articleId).unwrap();
        toast.success('Article unhidden and restored to live feed!');
      } else {
        await archiveArticle(articleId).unwrap();
        toast.success('Article hidden from public feed.');
      }
    } catch (err: unknown) {
      const errorMsg =
        (err as { data?: { detail?: string } })?.data?.detail ||
        'Failed to update article visibility.';
      toast.error(errorMsg);
    }
  };

  const handleDeleteClick = (article: { id: number; title: string }) => {
    setArticleToDelete(article);
  };

  const confirmDeleteArticle = async () => {
    if (!articleToDelete) return;
    try {
      await deleteArticle(articleToDelete.id).unwrap();
      toast.success('Article permanently deleted.');
      setArticleToDelete(null);
    } catch (err: unknown) {
      const errorMsg =
        (err as { data?: { detail?: string } })?.data?.detail ||
        'Failed to delete article.';
      toast.error(errorMsg);
    }
  };

  const confirmRemoveBreaking = async () => {
    if (!breakingToRemove) return;
    await handleToggleBreaking(breakingToRemove.id, false);
    setBreakingToRemove(null);
  };

  const renderStatusBadge = (status: ArticleStatus) => {
    switch (status) {
      case 'PENDING_REVIEW':
        return <Badge className="bg-amber-950/80 text-amber-300 border border-amber-500/40">Pending Review</Badge>;
      case 'IN_REVIEW':
        return <Badge className="bg-blue-950/80 text-blue-300 border border-blue-500/40">In Review</Badge>;
      case 'CHANGES_REQUESTED':
        return <Badge className="bg-red-950/80 text-red-300 border border-red-500/40">Changes Requested</Badge>;
      case 'PUBLISHED':
        return <Badge className="bg-emerald-950/80 text-emerald-300 border border-emerald-500/40">Published Live</Badge>;
      case 'ARCHIVED':
        return <Badge variant="outline" className="border-white/20 text-slate-400">Archived / Hidden</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      {/* Header Banner */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl bg-[#0D1635]/80 backdrop-blur-xl p-6 shadow-xl border border-white/15">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-blue-950/60 border border-blue-500/40 text-blue-400">
              <CheckSquare className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-white">Editor Command Desk</h1>
              <p className="text-xs text-slate-400 mt-0.5">
                Editorial verification, fact-checking, and one-click publishing authority.
              </p>
            </div>
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          className="self-start md:self-auto text-xs bg-white/5 hover:bg-white/10 border-white/15 text-slate-200 gap-1.5"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Refresh Desk</span>
        </Button>
      </div>

      {/* Filter Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        {/* Status Tabs */}
        <Tabs
          value={statusFilter}
          onValueChange={(val) => {
            setStatusFilter(val as ArticleStatus | '');
            setPage(0);
          }}
        >
          <TabsList className="bg-[#0D1635]/80 border border-white/15 p-1 flex-wrap h-auto gap-1 rounded-xl">
            <TabsTrigger value="PENDING_REVIEW" className="text-xs text-slate-300 data-[state=active]:bg-red-600 data-[state=active]:text-white">
              Pending Review
            </TabsTrigger>
            <TabsTrigger value="IN_REVIEW" className="text-xs text-slate-300 data-[state=active]:bg-red-600 data-[state=active]:text-white">
              In Review
            </TabsTrigger>
            <TabsTrigger value="PUBLISHED" className="text-xs text-slate-300 data-[state=active]:bg-red-600 data-[state=active]:text-white">
              Published Live
            </TabsTrigger>
            <TabsTrigger value="ARCHIVED" className="text-xs text-slate-300 data-[state=active]:bg-red-600 data-[state=active]:text-white">
              Hidden / Archived
            </TabsTrigger>
            <TabsTrigger value="" className="text-xs text-slate-300 data-[state=active]:bg-red-600 data-[state=active]:text-white">
              All Stories
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Locality Dropdown Filter */}
        <div className="w-64">
          <select
            value={selectedLocalityId}
            onChange={(e) => {
              setSelectedLocalityId(e.target.value ? Number(e.target.value) : '');
              setPage(0);
            }}
            className="w-full h-9 px-3 text-xs font-medium rounded-xl border border-white/15 bg-slate-900/90 text-white hover:bg-slate-800 transition-colors focus:ring-1 focus:ring-red-500 focus:outline-none"
          >
            <option value="">All Regions (అన్ని ప్రాంతాలు)</option>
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
      </div>

      {/* Loading Skeletons */}
      {isLoading && (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-20 w-full rounded-xl bg-white/5" />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && articles.length === 0 && (
        <div className="rounded-2xl border border-white/15 bg-[#0D1635]/80 p-12 text-center my-6 shadow-xl">
          <div className="mx-auto h-12 w-12 rounded-full bg-blue-950/60 border border-blue-500/40 flex items-center justify-center text-blue-400 mb-3">
            <CheckSquare className="h-6 w-6" />
          </div>
          <h3 className="text-base font-bold text-white">Queue is clear</h3>
          <p className="mt-1 text-xs text-slate-400">
            There are currently no articles waiting for review in this view.
          </p>
        </div>
      )}

      {/* Queue Table */}
      {!isLoading && articles.length > 0 && (
        <div className="rounded-2xl border border-white/15 bg-[#0D1635]/80 shadow-2xl overflow-hidden backdrop-blur-xl">
          <Table>
            <TableHeader>
              <TableRow className="bg-white/5 border-b border-white/10">
                <TableHead className="w-16 text-slate-300 font-bold">Cover</TableHead>
                <TableHead className="text-slate-300 font-bold">Title & Category</TableHead>
                <TableHead className="text-slate-300 font-bold">Reporter</TableHead>
                <TableHead className="text-slate-300 font-bold">Locality</TableHead>
                <TableHead className="text-slate-300 font-bold">Status</TableHead>
                <TableHead className="text-slate-300 font-bold">Submitted</TableHead>
                <TableHead className="text-right text-slate-300 font-bold">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-white/5">
              {articles.map((article) => (
                <TableRow key={article.id} className="hover:bg-white/5 transition-colors">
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
                              'https://placehold.co/100x75/070d24/ffffff?text=BTV';
                          }}
                        />
                      ) : (
                        <Newspaper className="h-5 w-5 text-slate-500" />
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Badge className="bg-red-600/80 text-white text-[10px] font-bold">
                          {article.categoryName}
                        </Badge>
                        {article.breaking && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setBreakingToRemove({ id: article.id, title: article.title });
                            }}
                            title="Click to remove Breaking News tag"
                            className="flex items-center gap-1 rounded bg-red-950/80 hover:bg-red-900 border border-red-500/60 px-2 py-0.5 text-[10px] font-bold text-yellow-300 transition-colors shadow-sm group cursor-pointer"
                          >
                            <Flame className="h-3 w-3 fill-yellow-300 animate-pulse" />
                            <span>Breaking</span>
                            <span className="text-red-400 group-hover:text-white text-[9px] ml-0.5">✕</span>
                          </button>
                        )}
                      </div>
                      <p className="font-bold text-white text-xs line-clamp-1 font-telugu">
                        {article.title}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-xs font-semibold text-slate-300 flex items-center gap-1">
                      <User className="h-3.5 w-3.5 text-slate-400" />
                      {article.authorName}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="text-xs text-slate-300 flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-red-400" />
                      {article.localityName}
                    </span>
                  </TableCell>
                  <TableCell>{renderStatusBadge(article.status)}</TableCell>
                  <TableCell className="text-xs text-slate-400">
                    {article.submittedAt
                      ? formatDistanceToNow(new Date(article.submittedAt), { addSuffix: true })
                      : '-'}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <Button
                        size="sm"
                        onClick={() => handleInspect(article)}
                        className="h-7 text-xs bg-red-600 hover:bg-red-500 text-white font-bold gap-1"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Inspect
                      </Button>
                      {article.status === 'PUBLISHED' && article.breaking && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setBreakingToRemove({ id: article.id, title: article.title })}
                          className="h-7 text-xs border-red-500/40 text-yellow-300 bg-red-950/40 hover:bg-red-900/60 gap-1"
                          title="Remove Breaking News tag from this article"
                        >
                          <Flame className="h-3 w-3 fill-yellow-300" />
                          <span>Remove Breaking</span>
                        </Button>
                      )}
                      {article.status === 'PUBLISHED' && !article.breaking && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleToggleBreaking(article.id, true)}
                          className="h-7 text-xs border-amber-500/30 text-amber-300 bg-amber-950/30 hover:bg-amber-900/50 gap-1"
                          title="Make this article Breaking News"
                        >
                          <Flame className="h-3 w-3 text-amber-400" />
                          <span>+ Breaking</span>
                        </Button>
                      )}
                      {article.status === 'PUBLISHED' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleToggleArchive(article.id, false)}
                          className="h-7 text-xs border-amber-500/30 text-amber-300 bg-amber-950/30 hover:bg-amber-900/40 gap-1"
                          title="Hide article from public readers"
                        >
                          <EyeOff className="h-3.5 w-3.5" />
                          Hide
                        </Button>
                      )}
                      {article.status === 'ARCHIVED' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleToggleArchive(article.id, true)}
                          className="h-7 text-xs border-emerald-500/30 text-emerald-300 bg-emerald-950/30 hover:bg-emerald-900/40 gap-1"
                          title="Unhide and restore live"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Restore
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDeleteClick({ id: article.id, title: article.title })}
                        className="h-7 w-7 p-0 text-slate-400 hover:text-red-400 hover:bg-red-950/40"
                        title="Delete article"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage(Math.max(0, page - 1))}
            disabled={page === 0 || isFetching}
            className="gap-1 text-xs border-white/15 text-slate-200 bg-white/5"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>
          <span className="text-xs text-slate-400 font-sans">
            Page {page + 1} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage(page + 1)}
            disabled={page >= totalPages - 1 || isFetching}
            className="gap-1 text-xs border-white/15 text-slate-200 bg-white/5"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Review Drawer (Sheet) */}
      <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
        <SheetContent className="max-w-3xl sm:max-w-4xl p-6 overflow-y-auto bg-[#070D24] border-l border-white/15 text-white">
          {isLoadingDetail || !detailedArticle ? (
            <div className="space-y-4 py-8">
              <Skeleton className="h-8 w-48 rounded bg-white/5" />
              <Skeleton className="h-64 w-full rounded-xl bg-white/5" />
              <Skeleton className="h-40 w-full rounded bg-white/5" />
            </div>
          ) : (
            <div className="space-y-6 pb-20">
              <SheetHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge className="bg-red-600 text-white text-xs">{detailedArticle.categoryName}</Badge>
                  <Badge variant="outline" className="text-xs border-white/20 text-slate-300">{detailedArticle.localityName}</Badge>
                  {renderStatusBadge(detailedArticle.status)}
                </div>
                <SheetTitle className="text-xl sm:text-2xl font-black text-white leading-snug pt-2 font-telugu">
                  {detailedArticle.title}
                </SheetTitle>
                <SheetDescription className="text-xs text-slate-400 flex items-center gap-4">
                  <span>Reporter: <strong className="text-slate-200">{detailedArticle.authorName}</strong></span>
                  <span>•</span>
                  <span>Submitted: {detailedArticle.submittedAt ? format(new Date(detailedArticle.submittedAt), 'dd/MM/yyyy hh:mm a') : '-'}</span>
                </SheetDescription>
              </SheetHeader>

              {/* Cover Image Preview */}
              {(detailedArticle.coverImageUrl || detailedArticle.coverImageId) && (
                <div className="rounded-xl overflow-hidden border border-white/15 bg-black">
                  <img
                    src={
                      detailedArticle.coverImageUrl ||
                      `/api/v1/public/images/${detailedArticle.coverImageId}`
                    }
                    alt={detailedArticle.title}
                    className="w-full max-h-72 object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        'https://placehold.co/800x450/070d24/ffffff?text=BTV+Media';
                    }}
                  />
                </div>
              )}

              {/* Summary Block */}
              <div className="rounded-xl border-l-4 border-red-600 bg-red-950/30 p-4 font-semibold text-slate-200 leading-relaxed text-sm font-telugu border border-red-500/20">
                <span className="block text-xs font-bold text-red-400 uppercase tracking-wider mb-1 font-sans">
                  Summary Highlights
                </span>
                {detailedArticle.summary}
              </div>

              {/* Full Article Content */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#F3C74A] mb-2 font-sans">
                  Article Body Content
                </h4>
                <div
                  className="tiptap-content font-telugu text-slate-200 text-base leading-relaxed bg-white/5 p-4 rounded-xl border border-white/10"
                  dangerouslySetInnerHTML={{ __html: detailedArticle.sanitizedContent }}
                />
              </div>

              {/* Audit Trail Workflow History */}
              {detailedArticle.workflowLogs && detailedArticle.workflowLogs.length > 0 && (
                <div className="pt-4 border-t border-white/10">
                  <h4 className="text-xs font-bold text-[#F3C74A] flex items-center gap-1.5 mb-3">
                    <History className="h-4 w-4" />
                    Editorial Review & Workflow History
                  </h4>
                  <div className="rounded-xl border border-white/10 bg-white/5 overflow-hidden text-xs">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-b border-white/10">
                          <TableHead className="py-2 text-slate-300">Action</TableHead>
                          <TableHead className="py-2 text-slate-300">Previous State</TableHead>
                          <TableHead className="py-2 text-slate-300">New State</TableHead>
                          <TableHead className="py-2 text-slate-300">Feedback Notes</TableHead>
                          <TableHead className="py-2 text-slate-300">Timestamp</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {detailedArticle.workflowLogs.map((log) => (
                          <TableRow key={log.id} className="border-b border-white/5">
                            <TableCell className="font-semibold text-white">{log.actionType}</TableCell>
                            <TableCell className="text-slate-400">{log.fromStatus || '-'}</TableCell>
                            <TableCell className="font-medium text-red-400">{log.toStatus}</TableCell>
                            <TableCell className="text-slate-300 italic font-telugu">{log.comments || '-'}</TableCell>
                            <TableCell className="text-slate-400 font-sans">
                              {log.createdAt ? format(new Date(log.createdAt), 'dd/MM hh:mm a') : '-'}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              )}

              {/* Action Controls Footer */}
              <div className="pt-6 border-t border-white/10 space-y-4">
                <div className="flex items-center justify-between p-3 rounded-xl bg-red-950/30 border border-red-500/30">
                  <div className="flex items-center gap-2.5">
                    <Flame className={`h-4 w-4 ${isBreaking ? 'text-red-500 fill-red-500' : 'text-slate-400'}`} />
                    <div>
                      <label htmlFor="breaking-toggle" className="text-xs font-bold text-red-300 cursor-pointer block">
                        {detailedArticle.status === 'PUBLISHED'
                          ? (isBreaking ? 'Breaking News Tag (ACTIVE)' : 'Breaking News Tag (OFF)')
                          : 'Publish as Breaking News'}
                      </label>
                      <span className="text-[11px] text-slate-400 block">
                        {detailedArticle.status === 'PUBLISHED'
                          ? (isBreaking ? 'Appears in breaking news ticker and top banner' : 'Standard regional article')
                          : 'Will trigger breaking news ticker and banner when published'}
                      </span>
                    </div>
                  </div>
                  <Switch
                    id="breaking-toggle"
                    checked={isBreaking}
                    disabled={isUpdatingBreaking}
                    onCheckedChange={(checked) => {
                      setIsBreaking(checked);
                      if (detailedArticle.status === 'PUBLISHED') {
                        handleToggleBreaking(detailedArticle.id, checked);
                      }
                    }}
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  {detailedArticle.status === 'PENDING_REVIEW' && (
                    <Button
                      variant="outline"
                      onClick={handleClaim}
                      disabled={isClaiming}
                      className="text-xs border-blue-500/40 text-blue-300 bg-blue-950/40 hover:bg-blue-900/60"
                    >
                      {isClaiming ? <Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" /> : null}
                      Claim for Review
                    </Button>
                  )}

                  {detailedArticle.status !== 'PUBLISHED' && (
                    <Button
                      variant="outline"
                      onClick={handleOpenRejectDialog}
                      disabled={isRejecting || isApproving}
                      className="text-xs border-amber-500/40 text-amber-300 bg-amber-950/40 hover:bg-amber-900/60"
                    >
                      <XCircle className="h-3.5 w-3.5 mr-1" />
                      Request Revisions
                    </Button>
                  )}

                  {detailedArticle.status === 'PUBLISHED' ? (
                    <Button
                      onClick={() => {
                        if (isBreaking) {
                          setBreakingToRemove({ id: detailedArticle.id, title: detailedArticle.title });
                        } else {
                          handleToggleBreaking(detailedArticle.id, true);
                        }
                      }}
                      disabled={isUpdatingBreaking}
                      className={`text-xs font-bold gap-1 shadow-md transition-all ${
                        isBreaking
                          ? 'bg-red-600 hover:bg-red-700 text-white'
                          : 'bg-amber-600 hover:bg-amber-500 text-white'
                      }`}
                    >
                      <Flame className={`h-3.5 w-3.5 ${isBreaking ? 'fill-yellow-300' : ''}`} />
                      <span>{isBreaking ? 'Remove Breaking News Tag' : 'Promote to Breaking News'}</span>
                    </Button>
                  ) : (
                    <Button
                      onClick={() => setIsApproveModalOpen(true)}
                      disabled={isApproving || isRejecting}
                      className="text-xs bg-emerald-600 hover:bg-emerald-500 text-white font-bold gap-1 shadow-lg shadow-emerald-950/60"
                    >
                      {isApproving ? (
                        <Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" />
                      ) : (
                        <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                      )}
                      Approve & Publish Live
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Rejection / Request Changes Dialog */}
      <Dialog open={isRejectDialogOpen} onOpenChange={setIsRejectDialogOpen}>
        <DialogContent className="bg-[#070D24] border border-white/15 text-white">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-white">
              Request Article Revisions
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-400">
              Please detail the necessary edits or fact-checking corrections for the journalist.
            </DialogDescription>
          </DialogHeader>
          <div className="py-2">
            <Textarea
              rows={4}
              placeholder="e.g. Please verify district quotes or rephrase the opening paragraph..."
              value={feedbackNotes}
              onChange={(e) => setFeedbackNotes(e.target.value)}
              className="text-xs bg-slate-900 border-white/15 text-white"
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsRejectDialogOpen(false)}
              className="text-xs border-white/15 text-slate-300"
            >
              Cancel
            </Button>
            <Button
              size="sm"
              disabled={isRejecting}
              onClick={handleConfirmReject}
              className="text-xs bg-red-600 hover:bg-red-500 text-white font-bold"
            >
              {isRejecting ? <Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" /> : null}
              Send Feedback
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirmation Modal: Approve & Publish */}
      <ConfirmModal
        isOpen={isApproveModalOpen}
        onClose={() => setIsApproveModalOpen(false)}
        onConfirm={handleApprove}
        isLoading={isApproving}
        title="Approve & Publish Article Live"
        description={
          <div className="space-y-2">
            <p>
              You are approving <strong className="text-white">&quot;{detailedArticle?.title}&quot;</strong> for immediate public distribution in{' '}
              <strong className="text-[#F3C74A]">{detailedArticle?.localityName}</strong>.
            </p>
            <div className={`p-2.5 rounded-xl border text-xs font-semibold ${
              isBreaking
                ? 'bg-red-950/40 border-red-500/30 text-yellow-300'
                : 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300'
            }`}>
              {isBreaking
                ? '🔥 Breaking News: This story will activate the red breaking news ticker on top header and homepage.'
                : '✓ Standard Publication: Will appear in regional latest stories.'}
            </div>
          </div>
        }
        confirmText="Yes, Publish Live"
        cancelText="Cancel"
        variant="success"
        icon="publish"
      />

      {/* Confirmation Modal: Delete Article */}
      <ConfirmModal
        isOpen={Boolean(articleToDelete)}
        onClose={() => setArticleToDelete(null)}
        onConfirm={confirmDeleteArticle}
        isLoading={isDeleting}
        title="Permanently Delete Article"
        description={
          <p>
            Are you sure you want to permanently delete <strong className="text-white">&quot;{articleToDelete?.title}&quot;</strong>? This action cannot be reversed and will remove all editorial review logs and media attachments.
          </p>
        }
        confirmText="Delete Permanently"
        cancelText="Cancel"
        variant="danger"
        icon="trash"
      />

      {/* Confirmation Modal: Remove Breaking News Tag */}
      <ConfirmModal
        isOpen={Boolean(breakingToRemove)}
        onClose={() => setBreakingToRemove(null)}
        onConfirm={confirmRemoveBreaking}
        isLoading={isUpdatingBreaking}
        title="Remove Breaking News Tag"
        description={
          <p>
            Are you sure you want to remove the Breaking News tag from <strong className="text-white">&quot;{breakingToRemove?.title}&quot;</strong>? The story will remain live in its category and district, but will be removed from the top header ticker.
          </p>
        }
        confirmText="Remove Breaking Tag"
        cancelText="Keep as Breaking"
        variant="warning"
        icon="flame"
      />
    </div>
  );
};
