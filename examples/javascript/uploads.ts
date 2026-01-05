/**
 * Cinebody API - Multipart Upload Examples
 *
 * This demonstrates the 3-step upload process:
 * 1. Get signed URLs from Cinebody API
 * 2. Upload chunks to S3
 * 3. Complete the upload with metadata
 */

import * as fs from 'fs';
import * as path from 'path';
import { get, post } from './client';
import type {
  MediaFile,
  UploadResponse,
  MediaFileResponse,
  ProjectsResponse,
  UploadParams,
  UploadUrlsResponse,
  UploadPart,
  CompleteUploadRequest,
  MediaFileFps,
  MediaFileQuality,
} from './types';

/**
 * Get upload URLs for a file
 */
export async function getUploadUrls(
  projectId: string,
  params: UploadParams
): Promise<UploadUrlsResponse> {
  const response = await get<UploadResponse>(
    `/app/3.0/projects/${projectId}/upload`,
    params as unknown as Record<string, string | number>
  );
  return {
    signedUrls: response.signedUrls,
    chunkSizeBytes: response.chunkSizeBytes,
    filename: response.filename,
  };
}

/**
 * Upload a single chunk to S3
 */
export async function uploadChunk(signedUrl: string, chunk: Buffer): Promise<string> {
  const response = await fetch(signedUrl, {
    method: 'PUT',
    body: chunk,
    headers: {
      'Content-Type': 'application/octet-stream',
    },
  });

  if (!response.ok) {
    throw new Error(`S3 upload failed: ${response.status}`);
  }

  // S3 returns ETag in response headers
  const etag = response.headers.get('etag');
  return etag?.replace(/"/g, '') || '';
}

/**
 * Complete a clip upload
 */
export async function completeClipUpload(
  projectId: string,
  params: CompleteUploadRequest
): Promise<MediaFile> {
  const response = await post<MediaFileResponse>(
    `/app/3.0/projects/${projectId}/clipCompleteUpload`,
    params
  );
  return response.mediaFile;
}

/**
 * Complete a shot example upload
 */
export async function completeShotExampleUpload(
  projectId: string,
  params: CompleteUploadRequest
): Promise<unknown> {
  return post(`/app/3.0/projects/${projectId}/shotExampleCompleteUpload`, params);
}

/**
 * Complete a teaser upload
 */
export async function completeTeaserUpload(
  projectId: string,
  params: CompleteUploadRequest
): Promise<unknown> {
  return post(`/app/3.0/projects/${projectId}/teaserCompleteUpload`, params);
}

export interface UploadVideoOptions {
  shotId?: string;
  duration?: number;
  fps?: MediaFileFps;
  quality?: MediaFileQuality;
  lat?: number;
  lng?: number;
}

/**
 * Upload a video file to a project (full workflow)
 */
export async function uploadVideo(
  projectId: string,
  filePath: string,
  options: UploadVideoOptions = {}
): Promise<MediaFile> {
  // Get file info
  const stats = fs.statSync(filePath);
  const fileSize = stats.size;
  const ext = path.extname(filePath).slice(1);
  const originalFileName = path.basename(filePath);

  // Determine content type
  const contentTypes: Record<string, string> = {
    mp4: 'video/mp4',
    mov: 'video/quicktime',
    avi: 'video/x-msvideo',
    webm: 'video/webm',
  };
  const contentType = contentTypes[ext] || 'video/mp4';

  console.log(`Uploading ${originalFileName} (${(fileSize / 1024 / 1024).toFixed(2)} MB)`);

  // Step 1: Get upload URLs
  console.log('Step 1: Getting upload URLs...');
  const { signedUrls, chunkSizeBytes, filename } = await getUploadUrls(projectId, {
    contentType,
    ext,
    type: 'clip',
    sizeBytes: fileSize,
  });

  console.log(`  Got ${signedUrls.length} signed URLs`);
  console.log(`  Chunk size: ${(chunkSizeBytes / 1024 / 1024).toFixed(2)} MB`);
  console.log(`  Server filename: ${filename}`);

  // Step 2: Upload chunks to S3
  console.log('Step 2: Uploading chunks to S3...');
  const parts: UploadPart[] = [];
  const fileBuffer = fs.readFileSync(filePath);

  let uploadId: string | null = null;

  for (let i = 0; i < signedUrls.length; i++) {
    const start = i * chunkSizeBytes;
    const end = Math.min(start + chunkSizeBytes, fileSize);
    const chunk = fileBuffer.slice(start, end);

    console.log(`  Uploading part ${i + 1}/${signedUrls.length}...`);
    const etag = await uploadChunk(signedUrls[i], chunk);

    // Extract uploadId from first URL (it's in the query params)
    if (i === 0 && signedUrls[i].includes('uploadId=')) {
      const url = new URL(signedUrls[i]);
      uploadId = url.searchParams.get('uploadId');
    }

    parts.push({
      partNumber: i + 1,
      etag,
    });
  }

  console.log('  All chunks uploaded successfully');

  // Step 3: Complete the upload
  console.log('Step 3: Completing upload...');
  const mediaFile = await completeClipUpload(projectId, {
    filename,
    originalFileName,
    contentType,
    parts,
    uploadId: uploadId || '',
    duration: options.duration,
    shotId: options.shotId,
    fps: options.fps,
    quality: options.quality,
    lat: options.lat,
    lng: options.lng,
  });

  console.log('Upload complete!');
  console.log(`  Media file ID: ${mediaFile.id}`);

  return mediaFile;
}

// Example usage
async function main(): Promise<void> {
  try {
    // Get a project to upload to
    const projectsResponse = await get<ProjectsResponse>('/app/3.0/projects', { limit: 1 });

    if (projectsResponse.projects.length === 0) {
      console.log('No projects found. Create a project first.');
      return;
    }

    const projectId = projectsResponse.projects[0].id;
    console.log(`Using project: ${projectsResponse.projects[0].title}\n`);

    // Check for a test video file
    const testVideoPath = process.argv[2];

    if (!testVideoPath) {
      console.log('Usage: npx ts-node uploads.ts <path-to-video-file>');
      console.log('\nExample:');
      console.log('  npx ts-node uploads.ts ./my-video.mp4');

      // Show what the upload URLs look like
      console.log('\n--- Demo: Getting upload URLs ---');
      const uploadInfo = await getUploadUrls(projectId, {
        contentType: 'video/mp4',
        ext: 'mp4',
        type: 'clip',
        sizeBytes: 10 * 1024 * 1024, // 10MB example
      });
      console.log('Upload info:', {
        urlCount: uploadInfo.signedUrls.length,
        chunkSizeMB: uploadInfo.chunkSizeBytes / 1024 / 1024,
        filename: uploadInfo.filename,
      });
      return;
    }

    // Upload the video
    if (!fs.existsSync(testVideoPath)) {
      console.error(`File not found: ${testVideoPath}`);
      return;
    }

    const mediaFile = await uploadVideo(projectId, testVideoPath, {
      duration: 30, // seconds
    });

    console.log('\nUploaded media file:', mediaFile);

  } catch (error) {
    console.error('Error:', (error as Error).message);
  }
}

main();
