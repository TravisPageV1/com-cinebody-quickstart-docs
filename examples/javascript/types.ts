/**
 * Cinebody API v3 TypeScript Type Definitions
 */

// ============================================
// Enums
// ============================================

export type OrganizationStatus = 'active' | 'inactive';

export type TeamStatus = 'active' | 'inactive';

export type UserStatus = 'active' | 'inactive' | 'pending';

export type UserOnlineStatus = 'online' | 'offline';

export type UserType = 'admin' | 'regular' | 'orgAdmin';

export type UserProjectStatus = 'active' | 'inactive';

export type ProjectStatus = 'active' | 'inactive' | 'archived';

export type ProjectType = 'standard' | 'template';

export type ProjectOrientation = 'landscape' | 'portrait' | 'both';

export type ProjectPublishStatus = 'draft' | 'published' | 'unpublished';

export type MediaFileStatus = 'pending' | 'approved' | 'rejected' | 'processing';

export type MediaFileFps = '24' | '25' | '30' | '60';

export type MediaFileQuality = 'sd' | 'hd' | '4k';

export type MediaFileOrientation = 'landscape' | 'portrait';

export type ProjectUploadType = 'clip' | 'edit' | 'shot' | 'shotExample';

export type NotificationType = 'push' | 'email' | 'sms';

export type NotificationStatus = 'pending' | 'sent' | 'failed';

export type SortOrder = 'asc' | 'desc';

export type ProjectsSortBy = 'title' | 'createdAt' | 'updatedAt';

export type UsersSortBy = 'name' | 'email' | 'createdAt';

export type TeamsSortBy = 'name' | 'createdAt' | 'updatedAt';

// ============================================
// Core Entities
// ============================================

export interface Address {
  street?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
}

export interface Organization {
  id: string;
  name: string;
  status: OrganizationStatus;
  address?: Address;
  createdAt: string;
  updatedAt: string;
}

export interface OrganizationStorageStatus {
  usedBytes: number;
  totalBytes: number;
  percentUsed: number;
}

export interface TeamProfileImages {
  thumbnail?: string;
  small?: string;
  medium?: string;
  large?: string;
}

export interface TeamUserCounts {
  total: number;
  admins: number;
  regular: number;
}

export interface TeamStorageUsage {
  usedBytes: number;
  totalBytes: number;
}

export interface Team {
  id: string;
  organizationId: string;
  name: string;
  description?: string;
  status: TeamStatus;
  profileImages?: TeamProfileImages;
  userCounts?: TeamUserCounts;
  storageUsage?: TeamStorageUsage;
  createdAt: string;
  updatedAt: string;
}

export interface TeamStats {
  projectCount: number;
  clipCount: number;
  userCount: number;
}

export interface UserProfileImages {
  thumbnail?: string;
  small?: string;
  medium?: string;
  large?: string;
}

export interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  status: UserStatus;
  onlineStatus?: UserOnlineStatus;
  type: UserType;
  profileImages?: UserProfileImages;
  createdAt: string;
  updatedAt: string;
}

export interface TeamUser extends User {
  role: UserType;
  joinedAt: string;
}

export interface ProjectUserCounts {
  total: number;
  admins: number;
  regular: number;
}

export interface ProjectMediaCounts {
  total: number;
  approved: number;
  pending: number;
  rejected: number;
}

export interface Project {
  id: string;
  teamId: string;
  organizationId: string;
  title: string;
  description?: string;
  joinCode: string;
  orientation: ProjectOrientation;
  shootType: string;
  type: ProjectType;
  status: ProjectStatus;
  publishStatus: ProjectPublishStatus;
  startAt?: string;
  endAt?: string;
  incentive?: string;
  isGeoVisible?: boolean;
  userCounts?: ProjectUserCounts;
  mediaCounts?: ProjectMediaCounts;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectStats {
  clipCount: number;
  userCount: number;
  totalDuration: number;
}

export interface MediaFile {
  id: string;
  projectId: string;
  userId?: string;
  shotId?: string;
  filename: string;
  originalFileName: string;
  contentType: string;
  status: MediaFileStatus;
  duration?: number;
  fps?: MediaFileFps;
  quality?: MediaFileQuality;
  orientation?: MediaFileOrientation;
  lat?: number;
  lng?: number;
  shotAt?: string;
  thumbnailUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Shot {
  id: string;
  projectId: string;
  title: string;
  description?: string;
  order: number;
  exampleUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ShotType {
  id: string;
  name: string;
  description?: string;
}

export interface ScheduledNotification {
  id: string;
  projectId?: string;
  teamId?: string;
  type: NotificationType;
  status: NotificationStatus;
  title: string;
  body: string;
  scheduledAt: string;
  sentAt?: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================
// API Request Types
// ============================================

export interface ListProjectsParams {
  q?: string;
  sortBy?: ProjectsSortBy;
  sortOrder?: SortOrder;
  orientation?: ProjectOrientation;
  type?: ProjectType;
  publishStatus?: ProjectPublishStatus;
  status?: ProjectStatus;
  organizationIds?: string;
  teamIds?: string;
  limit?: number;
  page?: number;
}

export interface ListTeamsParams {
  organizationIds?: string;
  sortBy?: TeamsSortBy;
  sortOrder?: SortOrder;
  limit?: number;
  page?: number;
}

export interface ListClipsParams {
  status?: MediaFileStatus;
  shotId?: string;
  limit?: number;
  page?: number;
}

export interface CreateProjectRequest {
  teamId: string;
  title: string;
  description: string;
  orientation: ProjectOrientation;
  shootType: string;
  type: ProjectType;
  joinCode?: string;
  startAt?: string;
  endAt?: string;
  incentive?: string;
  status?: ProjectStatus;
  publishStatus?: ProjectPublishStatus;
  isGeoVisible?: boolean;
}

export interface UpdateProjectRequest {
  title?: string;
  description?: string;
  orientation?: ProjectOrientation;
  status?: ProjectStatus;
  publishStatus?: ProjectPublishStatus;
  startAt?: string;
  endAt?: string;
  incentive?: string;
  isGeoVisible?: boolean;
}

export interface CreateTeamRequest {
  name: string;
  description?: string;
}

export interface UpdateTeamRequest {
  name?: string;
  description?: string;
}

export interface UploadParams {
  contentType: string;
  ext: string;
  type: ProjectUploadType;
  sizeBytes: number;
}

export interface UploadUrlsResponse {
  signedUrls: string[];
  chunkSizeBytes: number;
  filename: string;
}

export interface UploadPart {
  partNumber: number;
  etag: string;
}

export interface CompleteUploadRequest {
  filename: string;
  originalFileName: string;
  contentType: string;
  parts: UploadPart[];
  uploadId: string;
  duration?: number;
  shotId?: string;
  fps?: MediaFileFps;
  quality?: MediaFileQuality;
  orientation?: MediaFileOrientation;
  lat?: number;
  lng?: number;
  userId?: string;
  shotAt?: string;
  isEdit?: boolean;
  shotInCaseMode?: boolean;
}

// ============================================
// API Response Types
// ============================================

export interface ApiResponse {
  apiVersion: string;
}

export interface OrganizationsResponse extends ApiResponse {
  count: number;
  organizations: Organization[];
}

export interface OrganizationResponse extends ApiResponse {
  organization: Organization;
}

export interface TeamsResponse extends ApiResponse {
  count: number;
  teams: Team[];
}

export interface TeamResponse extends ApiResponse {
  team: Team;
}

export interface UsersResponse extends ApiResponse {
  count: number;
  users: User[];
}

export interface ProjectsResponse extends ApiResponse {
  count: number;
  projects: Project[];
}

export interface ProjectResponse extends ApiResponse {
  project: Project;
}

export interface ClipsResponse extends ApiResponse {
  count: number;
  mediaFiles: MediaFile[];
}

export interface MediaFileResponse extends ApiResponse {
  mediaFile: MediaFile;
}

export interface DownloadResponse extends ApiResponse {
  downloadUrl: string;
}

export interface ShotsResponse extends ApiResponse {
  shots: Shot[];
}

export interface ShotTypesResponse extends ApiResponse {
  shotTypes: ShotType[];
}

export interface ProjectTemplatesResponse extends ApiResponse {
  projectTemplates: Project[];
}

export interface JoinCodeResponse extends ApiResponse {
  joinCode: string;
}

export interface UploadResponse extends ApiResponse {
  signedUrls: string[];
  chunkSizeBytes: number;
  filename: string;
}
