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
  useGetLocalitiesQuery,
  useGetReporterArticleByIdQuery,
} from '@/store/apiSlice';
import { ArticleStatus, ArticleSummaryResponse } from '@/types';
import { groupLocalitiesByState, getStateDisplayName } from '@/utils/localityUtils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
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

  // API Hooks
  const { data: queueData, isLoading, isFetching } = useGetEditorQueueQuery({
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

  const articles = queueData?.content || [];
  const totalPages = queueData?.totalPages || 0;

  const handleOpenReview = (article: ArticleSummaryResponse) => {
    setSelectedArticleId(article.id);
    setIsBreaking(article.breaking || false);
    setIsSheetOpen(true);
  };

  const handleClaim = async (articleId: number) => {
    try {
      await claimArticle(articleId).unwrap();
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
      toast.success(
        isBreaking
          ? 'Article approved and published live as Breaking News!'
          : 'Article approved and published live!'
      );
      setIsSheetOpen(false);
    } catch (err: unknown) {
      const errorMsg =
        (err as { data?: { detail?: string } })?.data?.detail ||
        'Approval failed.';
      toast.error(errorMsg);
    }
  };

  const handleRejectSubmit = async () => {
    if (!selectedArticleId) return;
    if (!feedbackNotes.trim()) {
      toast.error('Please enter feedback notes describing the required revisions.');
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
      toast.success('Article returned to reporter with revision instructions.');
      setIsRejectDialogOpen(false);
      setIsSheetOpen(false);
      setFeedbackNotes('');
    } catch (err: unknown) {
      const errorMsg =
        (err as { data?: { detail?: string } })?.data?.detail ||
        'Failed to submit revision request.';
      toast.error(errorMsg);
    }
  };

  const handleArchive = async (articleId: number) => {
    try {
      await archiveArticle(articleId).unwrap();
      toast.success('Article hidden from public view (Archived).');
      setIsSheetOpen(false);
    } catch (err: unknown) {
      const errorMsg =
        (err as { data?: { detail?: string } })?.data?.detail ||
        'Failed to archive article.';
      toast.error(errorMsg);
    }
  };

  const handleUnarchive = async (articleId: number) => {
    try {
      await unarchiveArticle(articleId).unwrap();
      toast.success('Article restored and published live for readers!');
      setIsSheetOpen(false);
    } catch (err: unknown) {
      const errorMsg =
        (err as { data?: { detail?: string } })?.data?.detail ||
        'Failed to restore article.';
      toast.error(errorMsg);
    }
  };

  const handleDelete = async (articleId: number) => {
    if (!window.confirm('Are you sure you want to permanently delete this article? This action cannot be undone.')) {
      return;
    }
    try {
      await deleteArticle(articleId).unwrap();
      toast.success('Article permanently deleted.');
      setIsSheetOpen(false);
    } catch (err: unknown) {
      const errorMsg =
        (err as { data?: { detail?: string } })?.data?.detail ||
        'Failed to delete article.';
      toast.error(errorMsg);
    }
  };

  const renderStatusBadge = (status: ArticleStatus) => {
    switch (status) {
      case 'PENDING_REVIEW':
        return <Badge className="bg-amber-500 text-white">Pending Review</Badge>;
      case 'IN_REVIEW':
        return <Badge className="bg-blue-600 text-white">In Review</Badge>;
      case 'CHANGES_REQUESTED':
        return <Badge variant="destructive">Changes Requested</Badge>;
      case 'PUBLISHED':
        return <Badge className="bg-emerald-600 text-white">Published</Badge>;
      case 'ARCHIVED':
        return <Badge variant="outline">Archived</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header Banner */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl bg-white p-6 shadow-xs border border-gray-200">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-gray-900">Editor Command Desk</h1>
            <Badge className="bg-blue-600 text-white text-xs">Verification Desk</Badge>
          </div>
          <p className="text-xs text-gray-600">
            Editor: <strong>{user?.fullName}</strong> ({user?.email})
          </p>
        </div>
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
          <TabsList className="bg-white border border-gray-200 p-1 flex-wrap h-auto gap-1">
            <TabsTrigger value="PENDING_REVIEW" className="text-xs">
              Pending Review
            </TabsTrigger>
            <TabsTrigger value="IN_REVIEW" className="text-xs">
              In Review
            </TabsTrigger>
            <TabsTrigger value="PUBLISHED" className="text-xs">
              Published Live
            </TabsTrigger>
            <TabsTrigger value="ARCHIVED" className="text-xs">
              Hidden / Archived
            </TabsTrigger>
            <TabsTrigger value="" className="text-xs">
              All Stories
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Locality Dropdown Filter */}
        <div className="w-64">
          <Select
            value={selectedLocalityId}
            onChange={(e) => {
              setSelectedLocalityId(e.target.value ? Number(e.target.value) : '');
              setPage(0);
            }}
          >
            <option value="">All Regions (అన్ని ప్రాంతాలు)</option>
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
      </div>

      {/* Loading Skeletons */}
      {isLoading && (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-20 w-full rounded-xl" />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && articles.length === 0 && (
        <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center my-6">
          <div className="mx-auto h-12 w-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 mb-3">
            <CheckSquare className="h-6 w-6" />
          </div>
          <h3 className="text-base font-bold text-gray-800">Queue is clear</h3>
          <p className="mt-1 text-xs text-gray-500">
            There are currently no articles waiting for review in this view.
          </p>
        </div>
      )}

      {/* Queue Table */}
      {!isLoading && articles.length > 0 && (
        <div className="rounded-xl border border-gray-200 bg-white shadow-xs overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50/75">
                <TableHead className="w-16">Cover</TableHead>
                <TableHead>Title & Category</TableHead>
                <TableHead>Reporter</TableHead>
                <TableHead>Locality</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Submitted</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {articles.map((article) => (
                <TableRow key={article.id} className="hover:bg-gray-50/50">
                  <TableCell>
                    <div className="h-12 w-16 rounded-md overflow-hidden bg-gray-100 border border-gray-200 flex items-center justify-center shrink-0">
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
                              'https://placehold.co/120x90/e2e8f0/475569?text=Cover';
                          }}
                        />
                      ) : (
                        <Newspaper className="h-5 w-5 text-gray-300" />
                      )}
                    </div>
                  </TableCell>

                  <TableCell className="max-w-xs sm:max-w-md">
                    <div className="space-y-1">
                      <h4 className="font-bold text-sm text-gray-900 leading-snug line-clamp-1 font-telugu">
                        {article.title}
                      </h4>
                      <p className="text-xs text-red-600 font-semibold">{article.categoryName}</p>
                    </div>
                  </TableCell>

                  <TableCell className="text-xs font-medium text-gray-700">
                    <div className="flex items-center gap-1">
                      <User className="h-3.5 w-3.5 text-gray-400" />
                      {article.authorName}
                    </div>
                  </TableCell>

                  <TableCell className="text-xs text-gray-600">
                    <div className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-gray-400" />
                      {article.localityName}
                    </div>
                  </TableCell>

                  <TableCell>{renderStatusBadge(article.status)}</TableCell>

                  <TableCell className="text-xs text-gray-500 font-sans">
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3 text-gray-400" />
                      {article.submittedAt
                        ? formatDistanceToNow(new Date(article.submittedAt), { addSuffix: true })
                        : '-'}
                    </div>
                  </TableCell>

                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {/* Claim button if in PENDING_REVIEW */}
                      {article.status === 'PENDING_REVIEW' && (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={isClaiming}
                          onClick={() => handleClaim(article.id)}
                          className="h-8 gap-1 text-xs text-blue-700 border-blue-300 hover:bg-blue-50"
                        >
                          Claim Review
                        </Button>
                      )}

                      {/* Review / Inspect button */}
                      <Button
                        size="sm"
                        onClick={() => handleOpenReview(article)}
                        className="h-8 gap-1 text-xs bg-red-600 hover:bg-red-700 text-white"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Inspect & Review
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
        <div className="flex items-center justify-center gap-3 pt-6">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage(Math.max(0, page - 1))}
            disabled={page === 0 || isFetching}
            className="gap-1 text-xs"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>
          <span className="text-xs text-gray-600 font-sans">
            Page {page + 1} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage(page + 1)}
            disabled={page >= totalPages - 1 || isFetching}
            className="gap-1 text-xs"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Split-View Review Drawer (Sheet) */}
      <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
        <SheetContent className="max-w-3xl sm:max-w-4xl p-6 overflow-y-auto">
          {isLoadingDetail || !detailedArticle ? (
            <div className="space-y-4 py-8">
              <Skeleton className="h-8 w-48 rounded" />
              <Skeleton className="h-64 w-full rounded-xl" />
              <Skeleton className="h-40 w-full rounded" />
            </div>
          ) : (
            <div className="space-y-6 pb-20">
              <SheetHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge className="bg-red-600 text-white text-xs">{detailedArticle.categoryName}</Badge>
                  <Badge variant="outline" className="text-xs">{detailedArticle.localityName}</Badge>
                  {renderStatusBadge(detailedArticle.status)}
                </div>
                <SheetTitle className="text-xl sm:text-2xl font-black text-gray-900 leading-snug pt-2 font-telugu">
                  {detailedArticle.title}
                </SheetTitle>
                <SheetDescription className="text-xs text-gray-500 flex items-center gap-4">
                  <span>Reporter: <strong>{detailedArticle.authorName}</strong></span>
                  <span>•</span>
                  <span>Submitted: {detailedArticle.submittedAt ? format(new Date(detailedArticle.submittedAt), 'dd/MM/yyyy hh:mm a') : '-'}</span>
                </SheetDescription>
              </SheetHeader>

              {/* Cover Image Preview */}
              {(detailedArticle.coverImageUrl || detailedArticle.coverImageId) && (
                <div className="rounded-xl overflow-hidden border border-gray-200 bg-gray-900">
                  <img
                    src={
                      detailedArticle.coverImageUrl ||
                      `/api/v1/public/images/${detailedArticle.coverImageId}`
                    }
                    alt={detailedArticle.title}
                    className="w-full max-h-72 object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        'https://placehold.co/800x450/e2e8f0/475569?text=Cover+Image';
                    }}
                  />
                </div>
              )}

              {/* Summary Block */}
              <div className="rounded-xl border-l-4 border-red-600 bg-red-50/70 p-4 font-semibold text-gray-800 leading-relaxed text-sm font-telugu">
                <span className="block text-xs font-bold text-red-800 uppercase tracking-wider mb-1 font-sans">
                  Summary Highlights
                </span>
                {detailedArticle.summary}
              </div>

              {/* Full Article Content */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2 font-sans">
                  Article Body Content
                </h4>
                <div
                  className="tiptap-content font-telugu text-gray-800 text-base leading-relaxed bg-gray-50/60 p-4 rounded-xl border border-gray-200"
                  dangerouslySetInnerHTML={{ __html: detailedArticle.sanitizedContent }}
                />
              </div>

              {/* Audit Trail Workflow History */}
              {detailedArticle.workflowLogs && detailedArticle.workflowLogs.length > 0 && (
                <div className="pt-4 border-t border-gray-200">
                  <h4 className="text-xs font-bold text-gray-700 flex items-center gap-1.5 mb-3">
                    <History className="h-4 w-4 text-gray-500" />
                    Editorial Review & Workflow History
                  </h4>
                  <div className="rounded-lg border border-gray-200 bg-gray-50/50 overflow-hidden text-xs">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="py-2">Action</TableHead>
                          <TableHead className="py-2">Previous State</TableHead>
                          <TableHead className="py-2">New State</TableHead>
                          <TableHead className="py-2">Feedback Notes</TableHead>
                          <TableHead className="py-2">Timestamp</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {detailedArticle.workflowLogs.map((log) => (
                          <TableRow key={log.id}>
                            <TableCell className="font-semibold text-gray-800">{log.actionType}</TableCell>
                            <TableCell className="text-gray-500">{log.fromStatus || '-'}</TableCell>
                            <TableCell className="font-medium text-red-700">{log.toStatus}</TableCell>
                            <TableCell className="text-gray-600 italic font-telugu">{log.comments || '-'}</TableCell>
                            <TableCell className="text-gray-400 font-sans">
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
              <div className="pt-6 border-t border-gray-200 space-y-4">
                <div className="flex items-center justify-between p-3 rounded-lg bg-red-50/60 border border-red-200">
                  <div className="flex items-center gap-2">
                    <Flame className="h-4 w-4 text-red-600" />
                    <label htmlFor="breaking-toggle" className="text-xs font-bold text-red-900 cursor-pointer">
                      Publish as Breaking News
                    </label>
                  </div>
                  <Switch
                    id="breaking-toggle"
                    checked={isBreaking}
                    onCheckedChange={setIsBreaking}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2.5">
                  {/* Delete button (available for all states) */}
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => handleDelete(detailedArticle.id)}
                    disabled={isDeleting}
                    className="gap-1.5 text-xs text-red-600 border-red-300 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </Button>

                  {/* If ARCHIVED (Hidden): Show Restore button */}
                  {detailedArticle.status === 'ARCHIVED' && (
                    <Button
                      type="button"
                      onClick={() => handleUnarchive(detailedArticle.id)}
                      disabled={isUnarchiving}
                      className="gap-1.5 text-xs bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm font-bold"
                    >
                      <Eye className="h-4 w-4" />
                      Show Live to Readers (Restore)
                    </Button>
                  )}

                  {/* If PUBLISHED: Show Hide/Archive button */}
                  {detailedArticle.status === 'PUBLISHED' && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => handleArchive(detailedArticle.id)}
                      disabled={isArchiving}
                      className="gap-1.5 text-xs text-amber-700 border-amber-300 hover:bg-amber-50 font-medium"
                    >
                      <EyeOff className="h-4 w-4" />
                      Hide from Public (Archive)
                    </Button>
                  )}

                  {/* If in Review / Pending: Show Request Revisions & Approve */}
                  {detailedArticle.status !== 'PUBLISHED' && detailedArticle.status !== 'ARCHIVED' && (
                    <>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsRejectDialogOpen(true)}
                        disabled={isRejecting || isApproving}
                        className="gap-1.5 text-xs text-amber-700 border-amber-300 hover:bg-amber-50"
                      >
                        <XCircle className="h-4 w-4" />
                        Request Revisions
                      </Button>

                      <Button
                        type="button"
                        onClick={handleApprove}
                        disabled={isApproving || isRejecting}
                        className="gap-1.5 text-xs bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm font-bold"
                      >
                        {isApproving ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <CheckCircle2 className="h-4 w-4" />
                        )}
                        Approve & Publish Live
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Request Changes Dialog */}
      <Dialog open={isRejectDialogOpen} onOpenChange={setIsRejectDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-amber-600" />
              Request Story Revisions
            </DialogTitle>
            <DialogDescription className="text-xs text-gray-500">
              Provide feedback for the reporter explaining what needs to be revised. This message will appear in their studio.
            </DialogDescription>
          </DialogHeader>

          <div className="py-3">
            <Textarea
              rows={4}
              value={feedbackNotes}
              onChange={(e) => setFeedbackNotes(e.target.value)}
              placeholder="e.g. Please verify the numbers in the first paragraph and add source quotes..."
              className="text-xs"
              maxLength={1000}
            />
            <span className="text-[10px] text-gray-400 font-sans mt-1 block text-right">
              {feedbackNotes.length} / 1000 characters
            </span>
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsRejectDialogOpen(false)}
              className="text-xs"
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleRejectSubmit}
              disabled={isRejecting || !feedbackNotes.trim()}
              className="bg-amber-600 hover:bg-amber-700 text-white text-xs gap-1"
            >
              {isRejecting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
              Send Revision Request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
