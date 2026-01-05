/**
 * Browser-based upload functions for Cinebody API
 * Implements the 3-step multipart upload process
 */

import { getApiKey } from './client';

const BASE_URL = '/api';

export interface UploadUrlsResponse {
  signedUrls: string[];
  chunkSizeBytes: number;
  filename: string;
}

export interface UploadPart {
  partNumber: number;
  etag: string;
}

export interface UploadProgress {
  phase: 'preparing' | 'uploading' | 'completing' | 'done' | 'error';
  currentChunk: number;
  totalChunks: number;
  percentage: number;
  error?: string;
}

export type ProgressCallback = (progress: UploadProgress) => void;

/**
 * Step 1: Get signed upload URLs from Cinebody API
 */
async function getUploadUrls(
  projectId: string,
  contentType: string,
  ext: string,
  sizeBytes: number
): Promise<UploadUrlsResponse> {
  const key = getApiKey();
  if (!key) throw new Error('API key not set');

  const params = new URLSearchParams({
    contentType,
    ext,
    type: 'clip',
    sizeBytes: String(sizeBytes),
  });

  const url = `${BASE_URL}/app/3.0/projects/${projectId}/upload?${params}`;
  console.log('[Upload] Requesting upload URLs:', url);

  const response = await fetch(url, {
    headers: {
      'x-api-key': key,
      'Content-Type': 'application/json',
    },
  });

  const data = await response.json();
  console.log('[Upload] Response:', data);

  if (!response.ok || data.status === 'failure') {
    const reason = data.friendlyReason || data.reason || 'Upload not available';
    throw new Error(reason);
  }

  return {
    signedUrls: data.signedUrls,
    chunkSizeBytes: data.chunkSizeBytes,
    filename: data.filename,
  };
}

/**
 * Step 2: Upload a single chunk to S3
 */
async function uploadChunk(signedUrl: string, chunk: Blob): Promise<string> {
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
 * Step 3: Complete the upload
 */
async function completeUpload(
  projectId: string,
  params: {
    filename: string;
    originalFileName: string;
    contentType: string;
    parts: UploadPart[];
    uploadId: string;
    duration?: number;
  }
): Promise<void> {
  const key = getApiKey();
  if (!key) throw new Error('API key not set');

  const response = await fetch(`${BASE_URL}/app/3.0/projects/${projectId}/clipCompleteUpload`, {
    method: 'POST',
    headers: {
      'x-api-key': key,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(params),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to complete upload: ${error}`);
  }
}

/**
 * Get content type from file extension
 */
function getContentType(filename: string): string {
  const ext = filename.split('.').pop()?.toLowerCase() || '';
  const types: Record<string, string> = {
    mp4: 'video/mp4',
    mov: 'video/quicktime',
    avi: 'video/x-msvideo',
    webm: 'video/webm',
    m4v: 'video/x-m4v',
    '3gp': 'video/3gpp',
  };
  return types[ext] || 'video/mp4';
}

/**
 * Get file extension
 */
function getExtension(filename: string): string {
  return filename.split('.').pop()?.toLowerCase() || 'mp4';
}

/**
 * Upload a video file to a project (full workflow)
 */
export async function uploadVideo(
  projectId: string,
  file: File,
  onProgress?: ProgressCallback
): Promise<void> {
  const report = (progress: Partial<UploadProgress>) => {
    onProgress?.({
      phase: 'preparing',
      currentChunk: 0,
      totalChunks: 0,
      percentage: 0,
      ...progress,
    } as UploadProgress);
  };

  try {
    report({ phase: 'preparing', percentage: 0 });

    const contentType = getContentType(file.name);
    const ext = getExtension(file.name);

    // Step 1: Get upload URLs
    const { signedUrls, chunkSizeBytes, filename } = await getUploadUrls(
      projectId,
      contentType,
      ext,
      file.size
    );

    const totalChunks = signedUrls.length;
    report({ phase: 'uploading', currentChunk: 0, totalChunks, percentage: 5 });

    // Step 2: Upload chunks to S3
    const parts: UploadPart[] = [];
    let uploadId: string | null = null;

    for (let i = 0; i < signedUrls.length; i++) {
      const start = i * chunkSizeBytes;
      const end = Math.min(start + chunkSizeBytes, file.size);
      const chunk = file.slice(start, end);

      const etag = await uploadChunk(signedUrls[i], chunk);

      // Extract uploadId from first URL
      if (i === 0 && signedUrls[i].includes('uploadId=')) {
        const url = new URL(signedUrls[i]);
        uploadId = url.searchParams.get('uploadId');
      }

      parts.push({
        partNumber: i + 1,
        etag,
      });

      const percentage = 5 + Math.round(((i + 1) / totalChunks) * 85);
      report({ phase: 'uploading', currentChunk: i + 1, totalChunks, percentage });
    }

    // Step 3: Complete the upload
    report({ phase: 'completing', currentChunk: totalChunks, totalChunks, percentage: 95 });

    await completeUpload(projectId, {
      filename,
      originalFileName: file.name,
      contentType,
      parts,
      uploadId: uploadId || '',
    });

    report({ phase: 'done', currentChunk: totalChunks, totalChunks, percentage: 100 });
  } catch (error) {
    report({
      phase: 'error',
      error: error instanceof Error ? error.message : 'Upload failed',
    });
    throw error;
  }
}

/**
 * Validate if a file is a supported video format
 */
export function isValidVideoFile(file: File): boolean {
  const validTypes = [
    'video/mp4',
    'video/quicktime',
    'video/x-msvideo',
    'video/webm',
    'video/x-m4v',
    'video/3gpp',
  ];
  return validTypes.includes(file.type) || /\.(mp4|mov|avi|webm|m4v|3gp)$/i.test(file.name);
}
