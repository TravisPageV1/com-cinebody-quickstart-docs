/**
 * Cinebody API - Team Examples
 */

import { get, post, patch, del } from './client';
import type {
  Team,
  TeamStats,
  TeamUser,
  TeamsResponse,
  TeamResponse,
  UsersResponse,
  ListTeamsParams,
  CreateTeamRequest,
  UpdateTeamRequest,
  UserType,
} from './types';

/**
 * List all teams accessible to your API key
 */
export async function listTeams(params: ListTeamsParams = {}): Promise<Team[]> {
  const response = await get<TeamsResponse>('/app/3.0/teams', params as Record<string, string | number>);
  console.log(`Found ${response.count} teams`);
  return response.teams;
}

/**
 * Get a specific team by ID
 */
export async function getTeam(teamId: string): Promise<Team> {
  const response = await get<TeamResponse>(`/app/3.0/teams/${teamId}`);
  return response.team;
}

/**
 * Create a new team
 */
export async function createTeam(
  organizationId: string,
  teamData: CreateTeamRequest
): Promise<Team> {
  const response = await post<TeamResponse>(
    `/app/3.0/organizations/${organizationId}/teams`,
    teamData
  );
  return response.team;
}

/**
 * Update a team
 */
export async function updateTeam(teamId: string, updates: UpdateTeamRequest): Promise<Team> {
  const response = await patch<TeamResponse>(`/app/3.0/teams/${teamId}`, updates);
  return response.team;
}

/**
 * Delete a team
 */
export async function deleteTeam(teamId: string): Promise<void> {
  await del(`/app/3.0/teams/${teamId}`);
  console.log(`Team ${teamId} deleted`);
}

/**
 * Get team statistics
 */
export async function getTeamStats(teamId: string): Promise<TeamStats> {
  return get<TeamStats>(`/app/3.0/teams/${teamId}/stats`);
}

/**
 * List team members
 */
export async function listTeamUsers(teamId: string): Promise<TeamUser[]> {
  const response = await get<UsersResponse>(`/app/3.0/teams/${teamId}/users`);
  return response.users as TeamUser[];
}

/**
 * Add a user to a team
 */
export async function addTeamUser(
  teamId: string,
  userData: { userId: string; role: UserType }
): Promise<unknown> {
  return post(`/app/3.0/teams/${teamId}/users`, userData);
}

/**
 * Remove a user from a team
 */
export async function removeTeamUser(teamId: string, userId: string): Promise<void> {
  await del(`/app/3.0/teams/${teamId}/users/${userId}`);
  console.log(`User ${userId} removed from team ${teamId}`);
}

// Example usage
async function main(): Promise<void> {
  try {
    // List all teams
    const teams = await listTeams({ limit: 10 });
    console.log('Teams:', teams.map(t => t.name));

    if (teams.length > 0) {
      const teamId = teams[0].id;

      // Get team details
      const team = await getTeam(teamId);
      console.log('\nTeam details:', team.name);

      // Get team stats
      const stats = await getTeamStats(teamId);
      console.log('\nTeam stats:', stats);

      // List team members
      const users = await listTeamUsers(teamId);
      console.log('\nTeam members:', users.length);
    }
  } catch (error) {
    console.error('Error:', (error as Error).message);
  }
}

main();
