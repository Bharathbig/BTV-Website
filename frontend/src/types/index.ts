export type Role = 'ROLE_USER' | 'ROLE_REPORTER' | 'ROLE_EDITOR' | 'ROLE_ADMIN';

export interface User {
  id?: number;
  email: string;
  fullName: string;
  role: Role;
  assignedLocalityId: number | null;
}

export interface RegisterRequest {
  email: string;
  password: string;
  fullName: string;
  localityId?: number | null;
}

export interface UserSummaryDto {
  id: number;
  email: string;
  fullName: string;
  role: Role;
  assignedLocalityId: number | null;
  assignedLocalityName: string | null;
  active: boolean;
  createdAt: string;
}

export interface UpdateUserRoleRequest {
  id: number;
  role: Role;
}

export interface UpdateUserStatusRequest {
  id: number;
  active: boolean;
}

export interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
}

export interface AuthResponse {
  token: string;
  email: string;
  fullName: string;
  role: Role;
  assignedLocalityId: number | null;
}

export interface Locality {
  id: number;
  name: string;
  nameTe: string;
  district: string;
  state: string;
  slug: string;
}

export interface Category {
  id: number;
  name: string;
  nameTe: string;
  slug: string;
  displayOrder: number;
}

export type ArticleStatus =
  | 'DRAFT'
  | 'PENDING_REVIEW'
  | 'IN_REVIEW'
  | 'CHANGES_REQUESTED'
  | 'PUBLISHED'
  | 'ARCHIVED';

export interface PublicArticleSummary {
  id: number;
  slug: string;
  title: string;
  summary: string;
  coverImageId: string | null;
  coverImageUrl: string | null;
  languageCode: string;
  authorName: string;
  localityName: string;
  localityNameTe: string;
  localitySlug: string;
  categoryName: string;
  categoryNameTe: string;
  categorySlug: string;
  breaking: boolean;
  publishedAt: string;
}

export interface PublicArticleDetail {
  id: number;
  slug: string;
  title: string;
  summary: string;
  sanitizedContent: string;
  coverImageId: string | null;
  coverImageUrl: string | null;
  languageCode: string;
  authorName: string;
  editorName: string | null;
  localityName: string;
  localityNameTe: string;
  localitySlug: string;
  categoryName: string;
  categoryNameTe: string;
  categorySlug: string;
  breaking: boolean;
  publishedAt: string;
  updatedAt: string;
}

export interface WorkflowLog {
  id: number;
  articleId: number;
  actorId: number;
  actorName: string | null;
  fromStatus: ArticleStatus | string;
  toStatus: ArticleStatus | string;
  actionType: string;
  comments: string | null;
  createdAt: string;
}

export interface ArticleDetailResponse {
  id: number;
  slug: string;
  title: string;
  summary: string;
  sanitizedContent: string;
  coverImageId: string | null;
  coverImageUrl: string | null;
  languageCode: string;
  authorId: number;
  authorName: string;
  assignedEditorId: number | null;
  assignedEditorName: string | null;
  localityId: number;
  localityName: string;
  categoryId: number;
  categoryName: string;
  status: ArticleStatus;
  breaking: boolean;
  rejectionReason: string | null;
  version: number;
  submittedAt: string | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  workflowLogs: WorkflowLog[];
}

export interface ArticleSummaryResponse {
  id: number;
  slug: string;
  title: string;
  summary: string;
  coverImageId: string | null;
  coverImageUrl: string | null;
  languageCode: string;
  authorId: number;
  authorName: string;
  assignedEditorId: number | null;
  assignedEditorName: string | null;
  localityId: number;
  localityName: string;
  categoryId: number;
  categoryName: string;
  status: ArticleStatus;
  breaking: boolean;
  version: number;
  submittedAt: string | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PagedResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface SpringPage<T> {
  content: T[];
  number: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
  first: boolean;
  empty: boolean;
}

export interface UpsertArticleRequest {
  title: string;
  summary: string;
  rawHtmlContent: string;
  coverImageId?: string | null;
  languageCode?: string;
  localityId: number;
  categoryId: number;
}

export interface ApproveArticleRequest {
  breaking: boolean;
}

export interface RejectArticleRequest {
  feedbackNotes: string;
}

export interface ImageUploadResponse {
  imageId: string;
  imageUrl: string;
  fileName: string;
  size: number;
}

export type TypingMode = 'te' | 'en';
