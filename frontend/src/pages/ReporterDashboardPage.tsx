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
        return <Badge variant="secondary">Draft</Badge>;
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
      {/* Top Banner */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl bg-white p-6 shadow-xs border border-gray-200">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-gray-900">Reporter Studio</h1>
            <Badge className="bg-red-600 text-white text-xs">Field Journalist Portal</Badge>
          </div>
          <p className="text-xs text-gray-600 flex items-center gap-2">
            <span>Reporter: <strong>{user?.fullName}</strong> ({user?.email})</span>
            {assignedLocality && (
              <span className="flex items-center gap-1 text-red-700 bg-red-50 px-2 py-0.5 rounded-md font-semibold">
                <MapPin className="h-3 w-3" />
                {assignedLocality.name} ({assignedLocality.nameTe})
              </span>
            )}
          </p>
        </div>

        <Link to="/reporter/editor">
          <Button className="bg-red-600 hover:bg-red-700 text-white gap-2 text-xs shadow-md">
            <PlusCircle className="h-4 w-4" />
            Write New Article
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
          <TabsList className="bg-white border border-gray-200 p-1 flex-wrap h-auto gap-1">
            <TabsTrigger value="" className="text-xs">
              All Stories ({totalElements})
            </TabsTrigger>
            <TabsTrigger value="DRAFT" className="text-xs">
              Drafts
            </TabsTrigger>
            <TabsTrigger value="PENDING_REVIEW" className="text-xs">
              Pending Review
            </TabsTrigger>
            <TabsTrigger value="CHANGES_REQUESTED" className="text-xs">
              Changes Requested
            </TabsTrigger>
            <TabsTrigger value="PUBLISHED" className="text-xs">
              Published
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Loading state */}
        {isLoading && (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-20 w-full rounded-xl" />
            ))}
          </div>
        )}

        {/* Empty state */}
        {!isLoading && articles.length === 0 && (
          <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center my-6">
            <div className="mx-auto h-12 w-12 rounded-full bg-red-50 flex items-center justify-center text-red-600 mb-3">
              <Newspaper className="h-6 w-6" />
            </div>
            <h3 className="text-base font-bold text-gray-800">No stories found</h3>
            <p className="mt-1 text-xs text-gray-500">
              You haven't written any articles under this category yet.
            </p>
            <Link to="/reporter/editor" className="mt-4 inline-block">
              <Button size="sm" className="bg-red-600 hover:bg-red-700 text-xs text-white">
                Write Your First Story
              </Button>
            </Link>
          </div>
        )}

        {/* Articles Table */}
        {!isLoading && articles.length > 0 && (
          <div className="rounded-xl border border-gray-200 bg-white shadow-xs overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50/75">
                  <TableHead className="w-16">Cover</TableHead>
                  <TableHead>Title & Category</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Last Updated</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {articles.map((article) => (
                  <TableRow key={article.id} className="hover:bg-gray-50/50">
                    {/* Thumbnail */}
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

                    {/* Title & Category */}
                    <TableCell className="max-w-md">
                      <div className="space-y-1">
                        <h4 className="font-bold text-sm text-gray-900 leading-snug line-clamp-1 font-telugu">
                          {article.title}
                        </h4>
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          <span className="font-semibold text-red-600">
                            {article.categoryName}
                          </span>
                          <span>•</span>
                          <span>{article.localityName}</span>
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
                          <div className="flex items-center gap-1 text-[11px] text-amber-700 font-medium">
                            <AlertTriangle className="h-3 w-3 shrink-0" />
                            <span>Action Needed</span>
                          </div>
                        )}
                      </div>
                    </TableCell>

                    {/* Updated At */}
                    <TableCell className="text-xs text-gray-500 whitespace-nowrap">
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
                          <Link to={`/reporter/editor/${article.id}`}>
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-8 gap-1 text-xs text-gray-700 hover:text-red-600"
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
                            className="h-8 gap-1 text-xs bg-red-600 hover:bg-red-700 text-white"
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
                            className="h-8 gap-1 text-xs text-amber-700 hover:bg-amber-50"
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
                              className="h-8 gap-1 text-xs text-emerald-700 hover:bg-emerald-50"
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
              <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 bg-gray-50/50">
                <p className="text-xs text-gray-500">
                  Showing Page {page + 1} of {totalPages}
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 0}
                    onClick={() => setPage(page - 1)}
                    className="h-8 text-xs"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= totalPages - 1}
                    onClick={() => setPage(page + 1)}
                    className="h-8 text-xs"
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
