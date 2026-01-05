/**
 * Cinebody API - Clips & Media File Examples
 */

import { get, patch, del } from './client';
import type {
  MediaFile,
  Shot,
  ClipsResponse,
  MediaFileResponse,
  DownloadResponse,
  ShotsResponse,
  ProjectsResponse,
  ListClipsParams,
  MediaFileStatus,
} from './types';

/**
 * List all clips in a project
 */
export async function listProjectClips(
  projectId: string,
  params: ListClipsParams = {}
): Promise<MediaFile[]> {
  const response = await get<ClipsResponse>(
    `/app/3.0/projects/${projectId}/clips`,
    params as Record<string, string | number>
  );
  console.log(`Found ${response.count} clips`);
  return response.mediaFiles;
}

/**
 * Get download URL for a media file
 */
export async function getDownloadUrl(
  mediaFileId: string,
  params: { quality?: 'hd' | 'sd' } = {}
): Promise<string> {
  const response = await get<DownloadResponse>(
    `/app/3.0/mediaFiles/${mediaFileId}/download`,
    params
  );
  return response.downloadUrl;
}

/**
 * Batch download multiple media files
 */
export async function batchDownload(
  mediaFileIds: string[],
  params: Record<string, string> = {}
): Promise<unknown> {
  return get('/app/3.0/mediaFiles/download', {
    ...params,
    mediaFileIds: mediaFileIds.join(','),
  });
}

/**
 * Update a media file (e.g., moderate, update metadata)
 */
export async function updateMediaFile(
  mediaFileId: string,
  updates: { status?: MediaFileStatus; shotId?: string }
): Promise<MediaFile> {
  const response = await patch<MediaFileResponse>(
    `/app/3.0/mediaFiles/${mediaFileId}`,
    updates
  );
  return response.mediaFile;
}

/**
 * Delete a media file
 */
export async function deleteMediaFile(mediaFileId: string): Promise<void> {
  await del(`/app/3.0/mediaFiles/${mediaFileId}`);
  console.log(`Media file ${mediaFileId} deleted`);
}

/**
 * List shots in a project
 */
export async function listProjectShots(projectId: string): Promise<Shot[]> {
  const response = await get<ShotsResponse>(`/app/3.0/projects/${projectId}/shots`);
  return response.shots;
}

// Example usage
async function main(): Promise<void> {
  try {
    // First, get a project
    const projectsResponse = await get<ProjectsResponse>('/app/3.0/projects', { limit: 1 });

    if (projectsResponse.projects.length === 0) {
      console.log('No projects found');
      return;
    }

    const projectId = projectsResponse.projects[0].id;
    console.log(`Using project: ${projectsResponse.projects[0].title}`);

    // List clips in the project
    const clips = await listProjectClips(projectId, { limit: 10 });
    console.log('\nClips:', clips.map(c => ({
      id: c.id,
      status: c.status,
      duration: c.duration,
    })));

    // List shots in the project
    const shots = await listProjectShots(projectId);
    console.log('\nShots:', shots.map(s => s.title));

    // Get download URL for first clip
    if (clips.length > 0) {
      const downloadUrl = await getDownloadUrl(clips[0].id);
      console.log('\nDownload URL for first clip:', downloadUrl);
    }

  } catch (error) {
    console.error('Error:', (error as Error).message);
  }
}

main();
