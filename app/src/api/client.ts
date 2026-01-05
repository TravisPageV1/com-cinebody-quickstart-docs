/**
 * Cinebody API Client for Browser
 */

import type { ClipsResponse, ProjectResponse, ProjectsResponse } from '../types';

// Use proxy in development to avoid CORS issues
const BASE_URL = '/api';

let apiKey: string | null = null;

export function setApiKey(key: string): void {
  apiKey = key;
  localStorage.setItem('cinebody_api_key', key);
}

export function getApiKey(): string | null {
  if (!apiKey) {
    apiKey = localStorage.getItem('cinebody_api_key');
  }
  return apiKey;
}

export function clearApiKey(): void {
  apiKey = null;
  localStorage.removeItem('cinebody_api_key');
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const key = getApiKey();
  if (!key) {
    throw new Error('API key not set');
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    cache: 'no-store', // Prevent caching - signed URLs expire
    headers: {
      'x-api-key': key,
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`API Error ${response.status}: ${error}`);
  }

  return response.json();
}

export async function getProjects(): Promise<ProjectsResponse> {
  return request<ProjectsResponse>('/app/3.0/projects');
}

export async function getProject(projectId: string): Promise<ProjectResponse> {
  return request<ProjectResponse>(`/app/3.0/projects/${projectId}`);
}

export async function getProjectClips(
  projectId: string,
  params: { limit?: number; page?: number } = {}
): Promise<ClipsResponse> {
  const searchParams = new URLSearchParams();
  if (params.limit) searchParams.set('limit', String(params.limit));
  if (params.page) searchParams.set('page', String(params.page));

  const query = searchParams.toString();
  const endpoint = `/app/3.0/projects/${projectId}/clips${query ? `?${query}` : ''}`;

  const response = await request<ClipsResponse>(endpoint);
  return response;
}

interface DownloadUrlResponse {
  downloadUrl?: string;
  url?: string;
  streamUrl?: string;
  playbackUrl?: string;
  signedUrl?: string;
}

export async function getDownloadUrl(mediaFileId: string): Promise<string> {
  const response = await request<DownloadUrlResponse>(
    `/app/3.0/mediaFiles/${mediaFileId}/download`
  );
  return response.downloadUrl || response.url || response.streamUrl || response.playbackUrl || response.signedUrl || '';
}
