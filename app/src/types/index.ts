/**
 * Cinebody API Types for Clips Viewer
 */

export type MediaFileStatus = 'pending' | 'approved' | 'rejected' | 'processing';
export type MediaFileFps = '24' | '25' | '30' | '60';
export type MediaFileQuality = 'sd' | 'hd' | '4k';
export type MediaFileOrientation = 'landscape' | 'portrait';
export type ProjectStatus = 'active' | 'inactive' | 'archived';
export type ProjectOrientation = 'landscape' | 'portrait' | 'both';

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
  lengthSeconds?: number;
  fps?: MediaFileFps;
  quality?: MediaFileQuality;
  orientation?: MediaFileOrientation;
  lat?: number;
  lng?: number;
  shotAt?: string;
  thumbnailUrl?: string;
  thumbnails?: string[];
  thumbnail?: string;
  playbackUrl?: string;
  streamUrl?: string;
  videoUrl?: string;
  url?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectUserCounts {
  total: number;
  admins?: number;
  regular?: number;
}

export interface Project {
  id: string;
  teamId: string;
  organizationId: string;
  title: string;
  description?: string;
  joinCode: string;
  orientation: ProjectOrientation;
  status: ProjectStatus;
  userCounts?: ProjectUserCounts;
  createdAt: string;
  updatedAt: string;
}

export interface ClipsResponse {
  apiVersion: string;
  count: number;
  mediaFiles?: MediaFile[];
  clips?: MediaFile[];  // Alternative response key
}

export interface ProjectResponse {
  apiVersion: string;
  project: Project;
}

export interface DownloadResponse {
  apiVersion: string;
  downloadUrl: string;
}

export interface ProjectsResponse {
  apiVersion: string;
  count: number;
  projects: Project[];
}

export interface PaginationState {
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
}
