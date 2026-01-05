"""
Cinebody API - Clips & Media File Examples
"""

from client import get, patch, delete


def list_project_clips(project_id, params=None):
    """
    List all clips in a project

    Args:
        project_id: UUID of the project
        params: Query parameters (status, shot_id, limit, page)
    """
    response = get(f'/app/3.0/projects/{project_id}/clips', params=params)
    print(f"Found {response.get('count', 0)} clips")
    return response.get('mediaFiles', [])


def get_download_url(media_file_id, params=None):
    """
    Get download URL for a media file

    Args:
        media_file_id: UUID of the media file
        params: Query parameters (quality: 'hd' or 'sd')
    """
    response = get(f'/app/3.0/mediaFiles/{media_file_id}/download', params=params)
    return response.get('downloadUrl')


def batch_download(media_file_ids, params=None):
    """
    Batch download multiple media files

    Args:
        media_file_ids: List of media file UUIDs
        params: Additional query parameters
    """
    params = params or {}
    params['mediaFileIds'] = ','.join(media_file_ids)
    return get('/app/3.0/mediaFiles/download', params=params)


def update_media_file(media_file_id, updates):
    """
    Update a media file (e.g., moderate, update metadata)

    Args:
        media_file_id: UUID of the media file
        updates: dict with fields to update (status, shot_id)
    """
    response = patch(f'/app/3.0/mediaFiles/{media_file_id}', updates)
    return response.get('mediaFile')


def delete_media_file(media_file_id):
    """
    Delete a media file

    Args:
        media_file_id: UUID of the media file
    """
    delete(f'/app/3.0/mediaFiles/{media_file_id}')
    print(f'Media file {media_file_id} deleted')


def list_project_shots(project_id):
    """
    List shots in a project

    Args:
        project_id: UUID of the project
    """
    response = get(f'/app/3.0/projects/{project_id}/shots')
    return response.get('shots', [])


# Example usage
if __name__ == '__main__':
    try:
        # First, get a project
        projects_response = get('/app/3.0/projects', params={'limit': 1})
        projects = projects_response.get('projects', [])

        if not projects:
            print('No projects found')
            exit()

        project_id = projects[0]['id']
        print(f"Using project: {projects[0].get('title')}")

        # List clips in the project
        clips = list_project_clips(project_id, {'limit': 10})
        print('\nClips:')
        for clip in clips:
            print(f"  - {clip.get('id')}: status={clip.get('status')}, duration={clip.get('duration')}")

        # List shots in the project
        shots = list_project_shots(project_id)
        print(f"\nShots: {[s.get('title') for s in shots]}")

        # Get download URL for first clip
        if clips:
            download_url = get_download_url(clips[0]['id'])
            print(f"\nDownload URL for first clip: {download_url}")

    except Exception as e:
        print(f'Error: {e}')
