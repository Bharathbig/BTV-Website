import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import {
  AuthResponse,
  Category,
  Locality,
  PublicArticleSummary,
  PublicArticleDetail,
  PagedResponse,
  SpringPage,
  ArticleDetailResponse,
  ArticleSummaryResponse,
  UpsertArticleRequest,
  ApproveArticleRequest,
  RejectArticleRequest,
  ImageUploadResponse,
  ArticleStatus,
  RegisterRequest,
  UserSummaryDto,
  UpdateUserRoleRequest,
  UpdateUserStatusRequest,
} from '@/types';
import { RootState } from './store';

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: ((import.meta as any).env?.VITE_API_URL as string) || '/',
    prepareHeaders: (headers, { getState }) => {
      const state = getState() as RootState;
      const token = state.auth.token || localStorage.getItem('btv_token');
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['Article', 'ReporterArticle', 'EditorQueue', 'Taxonomy', 'Users'],
  endpoints: (builder) => ({
    // Auth
    login: builder.mutation<AuthResponse, { email: string; password: string }>({
      query: (credentials) => ({
        url: '/api/v1/auth/login',
        method: 'POST',
        body: credentials,
      }),
    }),

    register: builder.mutation<AuthResponse, RegisterRequest>({
      query: (credentials) => ({
        url: '/api/v1/auth/register',
        method: 'POST',
        body: credentials,
      }),
    }),

    // Admin Users Management
    getAdminUsers: builder.query<UserSummaryDto[], void>({
      query: () => '/api/v1/admin/users',
      providesTags: ['Users'],
    }),

    updateUserRole: builder.mutation<UserSummaryDto, UpdateUserRoleRequest>({
      query: ({ id, role }) => ({
        url: `/api/v1/admin/users/${id}/role`,
        method: 'PATCH',
        body: { role },
      }),
      invalidatesTags: ['Users'],
    }),

    updateUserStatus: builder.mutation<UserSummaryDto, UpdateUserStatusRequest>({
      query: ({ id, active }) => ({
        url: `/api/v1/admin/users/${id}/status`,
        method: 'PATCH',
        body: { active },
      }),
      invalidatesTags: ['Users'],
    }),

    // Taxonomies
    getLocalities: builder.query<Locality[], void>({
      query: () => '/api/v1/public/taxonomies/localities',
      providesTags: ['Taxonomy'],
    }),
    getCategories: builder.query<Category[], void>({
      query: () => '/api/v1/public/taxonomies/categories',
      providesTags: ['Taxonomy'],
    }),

    // Public News Feed
    getPublicArticles: builder.query<
      PagedResponse<PublicArticleSummary>,
      {
        locality?: string;
        category?: string;
        lang?: string;
        q?: string;
        breaking?: boolean;
        page?: number;
        size?: number;
      }
    >({
      query: (params) => {
        const queryParams = new URLSearchParams();
        if (params.locality) queryParams.set('locality', params.locality);
        if (params.category) queryParams.set('category', params.category);
        if (params.lang) queryParams.set('lang', params.lang);
        if (params.q) queryParams.set('q', params.q);
        if (params.breaking !== undefined) queryParams.set('breaking', String(params.breaking));
        if (params.page !== undefined) queryParams.set('page', String(params.page));
        if (params.size !== undefined) queryParams.set('size', String(params.size));

        return `/api/v1/public/articles?${queryParams.toString()}`;
      },
      providesTags: ['Article'],
    }),

    getArticleBySlug: builder.query<PublicArticleDetail, string>({
      query: (slug) => `/api/v1/public/articles/${slug}`,
      providesTags: (_result, _error, slug) => [{ type: 'Article', id: slug }],
    }),

    // Media BLOB Upload
    uploadImage: builder.mutation<ImageUploadResponse, FormData>({
      query: (formData) => ({
        url: '/api/v1/media/upload',
        method: 'POST',
        body: formData,
      }),
    }),

    // Reporter Studio
    getReporterArticles: builder.query<
      SpringPage<ArticleSummaryResponse>,
      { status?: ArticleStatus | ''; page?: number; size?: number }
    >({
      query: ({ status, page = 0, size = 10 }) => {
        const params = new URLSearchParams();
        if (status) params.set('status', status);
        params.set('page', String(page));
        params.set('size', String(size));
        return `/api/v1/reporter/articles?${params.toString()}`;
      },
      providesTags: ['ReporterArticle'],
    }),

    getReporterArticleById: builder.query<ArticleDetailResponse, number>({
      query: (id) => `/api/v1/reporter/articles/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'ReporterArticle', id }],
    }),

    createArticle: builder.mutation<ArticleDetailResponse, UpsertArticleRequest>({
      query: (body) => ({
        url: '/api/v1/reporter/articles',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['ReporterArticle', 'Article'],
    }),

    updateArticle: builder.mutation<
      ArticleDetailResponse,
      { id: number; data: UpsertArticleRequest }
    >({
      query: ({ id, data }) => ({
        url: `/api/v1/reporter/articles/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'ReporterArticle', id },
        'ReporterArticle',
        'Article',
      ],
    }),

    submitArticle: builder.mutation<ArticleDetailResponse, number>({
      query: (id) => ({
        url: `/api/v1/reporter/articles/${id}/submit`,
        method: 'PATCH',
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: 'ReporterArticle', id },
        'ReporterArticle',
        'EditorQueue',
      ],
    }),

    withdrawArticle: builder.mutation<ArticleDetailResponse, number>({
      query: (id) => ({
        url: `/api/v1/reporter/articles/${id}/withdraw`,
        method: 'PATCH',
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: 'ReporterArticle', id },
        'ReporterArticle',
        'EditorQueue',
      ],
    }),

    // Editor Desk
    getEditorQueue: builder.query<
      SpringPage<ArticleSummaryResponse>,
      { status?: ArticleStatus | ''; localityId?: number; page?: number; size?: number }
    >({
      query: ({ status, localityId, page = 0, size = 10 }) => {
        const params = new URLSearchParams();
        if (status) params.set('status', status);
        if (localityId) params.set('localityId', String(localityId));
        params.set('page', String(page));
        params.set('size', String(size));
        return `/api/v1/editor/queue?${params.toString()}`;
      },
      providesTags: ['EditorQueue'],
    }),

    claimArticle: builder.mutation<ArticleDetailResponse, number>({
      query: (id) => ({
        url: `/api/v1/editor/articles/${id}/claim`,
        method: 'PATCH',
      }),
      invalidatesTags: ['EditorQueue', 'ReporterArticle'],
    }),

    approveArticle: builder.mutation<
      ArticleDetailResponse,
      { id: number; data: ApproveArticleRequest }
    >({
      query: ({ id, data }) => ({
        url: `/api/v1/editor/articles/${id}/approve`,
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['EditorQueue', 'ReporterArticle', 'Article'],
    }),

    rejectArticle: builder.mutation<
      ArticleDetailResponse,
      { id: number; data: RejectArticleRequest }
    >({
      query: ({ id, data }) => ({
        url: `/api/v1/editor/articles/${id}/reject`,
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['EditorQueue', 'ReporterArticle'],
    }),

    archiveArticle: builder.mutation<ArticleDetailResponse, number>({
      query: (id) => ({
        url: `/api/v1/editor/articles/${id}/archive`,
        method: 'PATCH',
      }),
      invalidatesTags: ['EditorQueue', 'ReporterArticle', 'Article'],
    }),

    unarchiveArticle: builder.mutation<ArticleDetailResponse, number>({
      query: (id) => ({
        url: `/api/v1/editor/articles/${id}/unarchive`,
        method: 'PATCH',
      }),
      invalidatesTags: ['EditorQueue', 'ReporterArticle', 'Article'],
    }),

    deleteArticle: builder.mutation<void, number>({
      query: (id) => ({
        url: `/api/v1/editor/articles/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['EditorQueue', 'ReporterArticle', 'Article'],
    }),

    updateArticleBreaking: builder.mutation<
      ArticleDetailResponse,
      { id: number; breaking: boolean }
    >({
      query: ({ id, breaking }) => ({
        url: `/api/v1/editor/articles/${id}/breaking?breaking=${breaking}`,
        method: 'PATCH',
        body: { breaking },
      }),
      invalidatesTags: ['EditorQueue', 'ReporterArticle', 'Article'],
    }),
  }),
});

export const {
  useLoginMutation,
  useRegisterMutation,
  useGetAdminUsersQuery,
  useUpdateUserRoleMutation,
  useUpdateUserStatusMutation,
  useGetLocalitiesQuery,
  useGetCategoriesQuery,
  useGetPublicArticlesQuery,
  useGetArticleBySlugQuery,
  useUploadImageMutation,
  useGetReporterArticlesQuery,
  useGetReporterArticleByIdQuery,
  useCreateArticleMutation,
  useUpdateArticleMutation,
  useSubmitArticleMutation,
  useWithdrawArticleMutation,
  useGetEditorQueueQuery,
  useClaimArticleMutation,
  useApproveArticleMutation,
  useRejectArticleMutation,
  useArchiveArticleMutation,
  useUnarchiveArticleMutation,
  useDeleteArticleMutation,
  useUpdateArticleBreakingMutation,
} = apiSlice;
