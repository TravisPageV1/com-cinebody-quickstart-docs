/**
 * Cinebody API - Project Examples
 */

import { get, post, patch, del } from './client';
import type {
  Project,
  ProjectStats,
  ShotType,
  ProjectsResponse,
  ProjectResponse,
  ShotTypesResponse,
  ProjectTemplatesResponse,
  JoinCodeResponse,
  ListProjectsParams,
  CreateProjectRequest,
  UpdateProjectRequest,
} from './types';

/**
 * List all projects accessible to your API key
 */
export async function listProjects(params: ListProjectsParams = {}): Promise<Project[]> {
  const response = await get<ProjectsResponse>('/app/3.0/projects', params as Record<string, string | number>);
  console.log(`Found ${response.count} projects`);
  return response.projects;
}

/**
 * Get a specific project by ID
 */
export async function getProject(projectId: string): Promise<Project> {
  const response = await get<ProjectResponse>(`/app/3.0/projects/${projectId}`);
  return response.project;
}

/**
 * Find a project by join code
 */
export async function findProjectByJoinCode(joinCode: string): Promise<Project> {
  const response = await get<ProjectResponse>('/app/3.0/project', { joinCode });
  return response.project;
}

/**
 * Create a new project
 */
export async function createProject(projectData: CreateProjectRequest): Promise<Project> {
  const response = await post<ProjectResponse>('/app/3.0/projects', projectData);
  return response.project;
}

/**
 * Update a project
 */
export async function updateProject(
  projectId: string,
  updates: UpdateProjectRequest
): Promise<Project> {
  const response = await patch<ProjectResponse>(`/app/3.0/projects/${projectId}`, updates);
  return response.project;
}

/**
 * Delete a project
 */
export async function deleteProject(projectId: string): Promise<void> {
  await del(`/app/3.0/projects/${projectId}`);
  console.log(`Project ${projectId} deleted`);
}

/**
 * Get project statistics
 */
export async function getProjectStats(projectId: string): Promise<ProjectStats> {
  return get<ProjectStats>(`/app/3.0/projects/${projectId}/stats`);
}

/**
 * Check if a join code is available
 */
export async function checkJoinCodeAvailability(
  joinCode: string
): Promise<{ available: boolean }> {
  return get<{ available: boolean }>('/app/3.0/checkProjectCode', { joinCode });
}

/**
 * Generate a new join code
 */
export async function generateJoinCode(): Promise<string> {
  const response = await get<JoinCodeResponse>('/app/3.0/getProjectCode');
  return response.joinCode;
}

/**
 * Get available shot types
 */
export async function getShotTypes(): Promise<ShotType[]> {
  const response = await get<ShotTypesResponse>('/app/3.0/shotTypes');
  return response.shotTypes;
}

/**
 * Get project templates
 */
export async function getProjectTemplates(): Promise<Project[]> {
  const response = await get<ProjectTemplatesResponse>('/app/3.0/projectTemplates');
  return response.projectTemplates;
}

// Example usage
async function main(): Promise<void> {
  try {
    // List projects
    const projects = await listProjects({ limit: 10 });
    console.log('Projects:', projects.map(p => p.title));

    if (projects.length > 0) {
      const projectId = projects[0].id;

      // Get project details
      const project = await getProject(projectId);
      console.log('\nProject details:', project.title);
      console.log('Join code:', project.joinCode);

      // Get project stats
      const stats = await getProjectStats(projectId);
      console.log('\nProject stats:', stats);
    }

    // Get available shot types
    const shotTypes = await getShotTypes();
    console.log('\nAvailable shot types:', shotTypes?.length || 0);

    // Get project templates
    const templates = await getProjectTemplates();
    console.log('Available templates:', templates?.length || 0);

  } catch (error) {
    console.error('Error:', (error as Error).message);
  }
}

main();
