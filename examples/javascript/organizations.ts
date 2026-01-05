/**
 * Cinebody API - Organization Examples
 */

import { get, patch } from './client';
import type {
  Organization,
  OrganizationsResponse,
  OrganizationResponse,
  OrganizationStorageStatus,
} from './types';

/**
 * List all organizations accessible to your API key
 */
export async function listOrganizations(): Promise<Organization[]> {
  const response = await get<OrganizationsResponse>('/app/3.0/organizations');
  console.log(`Found ${response.count} organizations`);
  return response.organizations;
}

/**
 * Get a specific organization by ID
 */
export async function getOrganization(organizationId: string): Promise<Organization> {
  const response = await get<OrganizationResponse>(`/app/3.0/organizations/${organizationId}`);
  return response.organization;
}

/**
 * Update organization settings
 */
export async function updateOrganization(
  organizationId: string,
  updates: Partial<Organization>
): Promise<Organization> {
  const response = await patch<OrganizationResponse>(
    `/app/3.0/organizations/${organizationId}`,
    updates
  );
  return response.organization;
}

/**
 * Get organization storage information
 */
export async function getOrganizationStorage(
  organizationId: string
): Promise<OrganizationStorageStatus> {
  return get<OrganizationStorageStatus>(`/app/3.0/organizations/${organizationId}/storage`);
}

/**
 * Get organization statistics
 */
export async function getOrganizationStats(organizationId: string): Promise<Record<string, unknown>> {
  return get<Record<string, unknown>>(`/app/3.0/organizations/${organizationId}/stats`);
}

// Example usage
async function main(): Promise<void> {
  try {
    // List all organizations
    const orgs = await listOrganizations();
    console.log('Organizations:', orgs.map(o => o.name));

    if (orgs.length > 0) {
      const orgId = orgs[0].id;

      // Get organization details
      const org = await getOrganization(orgId);
      console.log('\nOrganization details:', org.name);

      // Get storage info
      const storage = await getOrganizationStorage(orgId);
      console.log('\nStorage info:', storage);

      // Get stats
      const stats = await getOrganizationStats(orgId);
      console.log('\nStats:', stats);
    }
  } catch (error) {
    console.error('Error:', (error as Error).message);
  }
}

main();
