"""
Cinebody API - Team Examples
"""

from client import get, post, patch, delete


def list_teams(params=None):
    """
    List all teams accessible to your API key

    Args:
        params: Query parameters (organization_ids, sort_by, sort_order, limit, page)
    """
    response = get('/app/3.0/teams', params=params)
    print(f"Found {response.get('count', 0)} teams")
    return response.get('teams', [])


def get_team(team_id):
    """
    Get a specific team by ID

    Args:
        team_id: UUID of the team
    """
    response = get(f'/app/3.0/teams/{team_id}')
    return response.get('team')


def create_team(organization_id, team_data):
    """
    Create a new team

    Args:
        organization_id: UUID of the parent organization
        team_data: dict with name, description
    """
    response = post(f'/app/3.0/organizations/{organization_id}/teams', team_data)
    return response.get('team')


def update_team(team_id, updates):
    """
    Update a team

    Args:
        team_id: UUID of the team
        updates: dict of fields to update
    """
    response = patch(f'/app/3.0/teams/{team_id}', updates)
    return response.get('team')


def delete_team(team_id):
    """
    Delete a team

    Args:
        team_id: UUID of the team
    """
    delete(f'/app/3.0/teams/{team_id}')
    print(f'Team {team_id} deleted')


def get_team_stats(team_id):
    """
    Get team statistics

    Args:
        team_id: UUID of the team
    """
    return get(f'/app/3.0/teams/{team_id}/stats')


def list_team_users(team_id):
    """
    List team members

    Args:
        team_id: UUID of the team
    """
    response = get(f'/app/3.0/teams/{team_id}/users')
    return response.get('users', [])


def add_team_user(team_id, user_data):
    """
    Add a user to a team

    Args:
        team_id: UUID of the team
        user_data: dict with userId, role
    """
    return post(f'/app/3.0/teams/{team_id}/users', user_data)


def remove_team_user(team_id, user_id):
    """
    Remove a user from a team

    Args:
        team_id: UUID of the team
        user_id: UUID of the user to remove
    """
    delete(f'/app/3.0/teams/{team_id}/users/{user_id}')
    print(f'User {user_id} removed from team {team_id}')


# Example usage
if __name__ == '__main__':
    try:
        # List all teams
        teams = list_teams({'limit': 10})
        print('Teams:', [t.get('name') for t in teams])

        if teams:
            team_id = teams[0]['id']

            # Get team details
            team = get_team(team_id)
            print(f"\nTeam details: {team.get('name')}")

            # Get team stats
            stats = get_team_stats(team_id)
            print(f"\nTeam stats: {stats}")

            # List team members
            users = list_team_users(team_id)
            print(f"\nTeam members: {len(users)}")

    except Exception as e:
        print(f'Error: {e}')
