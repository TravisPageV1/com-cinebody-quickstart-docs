"""
Cinebody API - Project Examples
"""

from client import get, post, patch, delete


def list_projects(params=None):
    """
    List all projects accessible to your API key

    Args:
        params: Query parameters (q, team_ids, organization_ids, status, sort_by, etc.)
    """
    response = get('/app/3.0/projects', params=params)
    print(f"Found {response.get('count', 0)} projects")
    return response.get('projects', [])


def get_project(project_id):
    """
    Get a specific project by ID

    Args:
        project_id: UUID of the project
    """
    response = get(f'/app/3.0/projects/{project_id}')
    return response.get('project')


def find_project_by_join_code(join_code):
    """
    Find a project by join code

    Args:
        join_code: Project join code
    """
    response = get('/app/3.0/project', params={'joinCode': join_code})
    return response.get('project')


def create_project(project_data):
    """
    Create a new project

    Args:
        project_data: dict with required fields:
            - teamId: UUID of the parent team
            - title: Project title
            - description: Project description
            - orientation: 'landscape', 'portrait', or 'both'
            - shootType: Type of shoot (e.g., 'event')
            - type: Project type
        Optional fields:
            - joinCode: Custom join code
            - startAt: Start date (ISO 8601)
            - endAt: End date (ISO 8601)
    """
    response = post('/app/3.0/projects', project_data)
    return response.get('project')


def update_project(project_id, updates):
    """
    Update a project

    Args:
        project_id: UUID of the project
        updates: dict of fields to update
    """
    response = patch(f'/app/3.0/projects/{project_id}', updates)
    return response.get('project')


def delete_project(project_id):
    """
    Delete a project

    Args:
        project_id: UUID of the project
    """
    delete(f'/app/3.0/projects/{project_id}')
    print(f'Project {project_id} deleted')


def get_project_stats(project_id):
    """
    Get project statistics

    Args:
        project_id: UUID of the project
    """
    return get(f'/app/3.0/projects/{project_id}/stats')


def check_join_code_availability(join_code):
    """
    Check if a join code is available

    Args:
        join_code: Join code to check
    """
    return get('/app/3.0/checkProjectCode', params={'joinCode': join_code})


def generate_join_code():
    """Generate a new join code"""
    response = get('/app/3.0/getProjectCode')
    return response.get('joinCode')


def get_shot_types():
    """Get available shot types"""
    response = get('/app/3.0/shotTypes')
    return response.get('shotTypes', [])


def get_project_templates():
    """Get project templates"""
    response = get('/app/3.0/projectTemplates')
    return response.get('projectTemplates', [])


# Example usage
if __name__ == '__main__':
    try:
        # List projects
        projects = list_projects({'limit': 10})
        print('Projects:', [p.get('title') for p in projects])

        if projects:
            project_id = projects[0]['id']

            # Get project details
            project = get_project(project_id)
            print(f"\nProject details: {project.get('title')}")
            print(f"Join code: {project.get('joinCode')}")

            # Get project stats
            stats = get_project_stats(project_id)
            print(f"\nProject stats: {stats}")

        # Get available shot types
        shot_types = get_shot_types()
        print(f"\nAvailable shot types: {len(shot_types)}")

        # Get project templates
        templates = get_project_templates()
        print(f"Available templates: {len(templates)}")

    except Exception as e:
        print(f'Error: {e}')
