"""
Cinebody API - Organization Examples
"""

from client import get, patch


def list_organizations():
    """List all organizations accessible to your API key"""
    response = get('/app/3.0/organizations')
    print(f"Found {response.get('count', 0)} organizations")
    return response.get('organizations', [])


def get_organization(organization_id):
    """
    Get a specific organization by ID

    Args:
        organization_id: UUID of the organization
    """
    response = get(f'/app/3.0/organizations/{organization_id}')
    return response.get('organization')


def update_organization(organization_id, updates):
    """
    Update organization settings

    Args:
        organization_id: UUID of the organization
        updates: dict of fields to update
    """
    response = patch(f'/app/3.0/organizations/{organization_id}', updates)
    return response.get('organization')


def get_organization_storage(organization_id):
    """
    Get organization storage information

    Args:
        organization_id: UUID of the organization
    """
    return get(f'/app/3.0/organizations/{organization_id}/storage')


def get_organization_stats(organization_id):
    """
    Get organization statistics

    Args:
        organization_id: UUID of the organization
    """
    return get(f'/app/3.0/organizations/{organization_id}/stats')


# Example usage
if __name__ == '__main__':
    try:
        # List all organizations
        orgs = list_organizations()
        print('Organizations:', [o.get('name') for o in orgs])

        if orgs:
            org_id = orgs[0]['id']

            # Get organization details
            org = get_organization(org_id)
            print(f"\nOrganization details: {org.get('name')}")

            # Get storage info
            storage = get_organization_storage(org_id)
            print(f"\nStorage info: {storage}")

            # Get stats
            stats = get_organization_stats(org_id)
            print(f"\nStats: {stats}")

    except Exception as e:
        print(f'Error: {e}')
