/**
 * Cinebody API Client
 * Base client setup with authentication
 */

const BASE_URL = process.env.CINEBODY_API_URL || 'https://app-api.cinebody.com';
const API_KEY = process.env.CINEBODY_API_KEY;

if (!API_KEY) {
  console.error('Error: CINEBODY_API_KEY environment variable is required');
  process.exit(1);
}

export interface RequestOptions extends RequestInit {
  headers?: Record<string, string>;
}

/**
 * Make an authenticated API request
 */
export async function apiRequest<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const url = `${BASE_URL}${endpoint}`;

  const response = await fetch(url, {
    ...options,
    headers: {
      'x-api-key': API_KEY,
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`API Error ${response.status}: ${error}`);
  }

  return response.json() as Promise<T>;
}

/**
 * GET request helper
 */
export async function get<T>(endpoint: string, params: Record<string, string | number | undefined> = {}): Promise<T> {
  const filteredParams = Object.fromEntries(
    Object.entries(params).filter(([_, v]) => v !== undefined)
  ) as Record<string, string>;

  const searchParams = new URLSearchParams(filteredParams);
  const queryString = searchParams.toString();
  const url = queryString ? `${endpoint}?${queryString}` : endpoint;
  return apiRequest<T>(url);
}

/**
 * POST request helper
 */
export async function post<T>(endpoint: string, body: unknown): Promise<T> {
  return apiRequest<T>(endpoint, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

/**
 * PATCH request helper
 */
export async function patch<T>(endpoint: string, body: unknown): Promise<T> {
  return apiRequest<T>(endpoint, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

/**
 * DELETE request helper
 */
export async function del<T>(endpoint: string): Promise<T> {
  return apiRequest<T>(endpoint, {
    method: 'DELETE',
  });
}

/**
 * PUT request helper (for binary uploads like images)
 */
export async function put<T>(
  endpoint: string,
  body: BodyInit,
  contentType = 'application/octet-stream'
): Promise<T> {
  return apiRequest<T>(endpoint, {
    method: 'PUT',
    headers: { 'Content-Type': contentType },
    body,
  });
}

export { BASE_URL, API_KEY };
