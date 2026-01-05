"""
Cinebody API - Multipart Upload Examples

This demonstrates the 3-step upload process:
1. Get signed URLs from Cinebody API
2. Upload chunks to S3
3. Complete the upload with metadata
"""

import os
import sys
import requests
from urllib.parse import urlparse, parse_qs
from client import get, post


def get_upload_urls(project_id, params):
    """
    Get upload URLs for a file

    Args:
        project_id: UUID of the project
        params: dict with:
            - contentType: MIME type (e.g., 'video/mp4')
            - ext: File extension (e.g., 'mp4')
            - type: Upload type ('clip', 'edit', 'shot', 'shotExample')
            - sizeBytes: File size in bytes

    Returns:
        dict with signedUrls, chunkSizeBytes, filename
    """
    response = get(f'/app/3.0/projects/{project_id}/upload', params=params)
    return {
        'signedUrls': response.get('signedUrls', []),
        'chunkSizeBytes': response.get('chunkSizeBytes', 5242880),
        'filename': response.get('filename'),
    }


def upload_chunk(signed_url, chunk):
    """
    Upload a single chunk to S3

    Args:
        signed_url: Pre-signed S3 URL
        chunk: File chunk data (bytes)

    Returns:
        str: ETag from S3 response
    """
    response = requests.put(
        signed_url,
        data=chunk,
        headers={'Content-Type': 'application/octet-stream'},
    )
    response.raise_for_status()

    # S3 returns ETag in response headers
    etag = response.headers.get('ETag', '').replace('"', '')
    return etag


def complete_clip_upload(project_id, params):
    """
    Complete a clip upload

    Args:
        project_id: UUID of the project
        params: dict with completion parameters

    Returns:
        dict: MediaFile object
    """
    response = post(f'/app/3.0/projects/{project_id}/clipCompleteUpload', params)
    return response.get('mediaFile')


def complete_shot_example_upload(project_id, params):
    """Complete a shot example upload"""
    return post(f'/app/3.0/projects/{project_id}/shotExampleCompleteUpload', params)


def complete_teaser_upload(project_id, params):
    """Complete a teaser upload"""
    return post(f'/app/3.0/projects/{project_id}/teaserCompleteUpload', params)


def upload_video(project_id, file_path, options=None):
    """
    Upload a video file to a project (full workflow)

    Args:
        project_id: UUID of the project
        file_path: Path to the video file
        options: dict with optional fields:
            - shot_id: Associated shot ID
            - duration: Video duration in seconds
            - fps: Frame rate
            - quality: Video quality
            - lat: Latitude where filmed
            - lng: Longitude where filmed

    Returns:
        dict: MediaFile object
    """
    options = options or {}

    # Get file info
    file_size = os.path.getsize(file_path)
    ext = os.path.splitext(file_path)[1].lstrip('.')
    original_filename = os.path.basename(file_path)

    # Determine content type
    content_types = {
        'mp4': 'video/mp4',
        'mov': 'video/quicktime',
        'avi': 'video/x-msvideo',
        'webm': 'video/webm',
    }
    content_type = content_types.get(ext, 'video/mp4')

    print(f"Uploading {original_filename} ({file_size / 1024 / 1024:.2f} MB)")

    # Step 1: Get upload URLs
    print('Step 1: Getting upload URLs...')
    upload_info = get_upload_urls(project_id, {
        'contentType': content_type,
        'ext': ext,
        'type': 'clip',
        'sizeBytes': file_size,
    })

    signed_urls = upload_info['signedUrls']
    chunk_size = upload_info['chunkSizeBytes']
    filename = upload_info['filename']

    print(f"  Got {len(signed_urls)} signed URLs")
    print(f"  Chunk size: {chunk_size / 1024 / 1024:.2f} MB")
    print(f"  Server filename: {filename}")

    # Step 2: Upload chunks to S3
    print('Step 2: Uploading chunks to S3...')
    parts = []
    upload_id = None

    with open(file_path, 'rb') as f:
        for i, signed_url in enumerate(signed_urls):
            chunk = f.read(chunk_size)

            print(f"  Uploading part {i + 1}/{len(signed_urls)}...")
            etag = upload_chunk(signed_url, chunk)

            # Extract uploadId from first URL
            if i == 0 and 'uploadId=' in signed_url:
                parsed = urlparse(signed_url)
                params = parse_qs(parsed.query)
                upload_id = params.get('uploadId', [None])[0]

            parts.append({
                'partNumber': i + 1,
                'etag': etag,
            })

    print('  All chunks uploaded successfully')

    # Step 3: Complete the upload
    print('Step 3: Completing upload...')
    media_file = complete_clip_upload(project_id, {
        'filename': filename,
        'originalFileName': original_filename,
        'contentType': content_type,
        'parts': parts,
        'uploadId': upload_id,
        'duration': options.get('duration'),
        'shotId': options.get('shot_id'),
        'fps': options.get('fps'),
        'quality': options.get('quality'),
        'lat': options.get('lat'),
        'lng': options.get('lng'),
    })

    print('Upload complete!')
    print(f"  Media file ID: {media_file.get('id')}")

    return media_file


# Example usage
if __name__ == '__main__':
    try:
        # Get a project to upload to
        projects_response = get('/app/3.0/projects', params={'limit': 1})
        projects = projects_response.get('projects', [])

        if not projects:
            print('No projects found. Create a project first.')
            exit()

        project_id = projects[0]['id']
        print(f"Using project: {projects[0].get('title')}\n")

        # Check for a test video file
        test_video_path = sys.argv[1] if len(sys.argv) > 1 else None

        if not test_video_path:
            print('Usage: python uploads.py <path-to-video-file>')
            print('\nExample:')
            print('  python uploads.py ./my-video.mp4')

            # Show what the upload URLs look like
            print('\n--- Demo: Getting upload URLs ---')
            upload_info = get_upload_urls(project_id, {
                'contentType': 'video/mp4',
                'ext': 'mp4',
                'type': 'clip',
                'sizeBytes': 10 * 1024 * 1024,  # 10MB example
            })
            print('Upload info:', {
                'urlCount': len(upload_info['signedUrls']),
                'chunkSizeMB': upload_info['chunkSizeBytes'] / 1024 / 1024,
                'filename': upload_info['filename'],
            })
            exit()

        # Upload the video
        if not os.path.exists(test_video_path):
            print(f'File not found: {test_video_path}')
            exit(1)

        media_file = upload_video(project_id, test_video_path, {
            'duration': 30,  # seconds
        })

        print(f'\nUploaded media file: {media_file}')

    except Exception as e:
        print(f'Error: {e}')
