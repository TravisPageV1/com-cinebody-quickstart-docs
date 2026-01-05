"""
Cinebody API Client
Base client setup with authentication
"""

import os
import requests

BASE_URL = os.environ.get('CINEBODY_API_URL', 'https://app-api.cinebody.com')
API_KEY = os.environ.get('CINEBODY_API_KEY')

if not API_KEY:
    print('Error: CINEBODY_API_KEY environment variable is required')
    exit(1)


def get_headers():
    """Get default headers with authentication"""
    return {
        'x-api-key': API_KEY,
        'Content-Type': 'application/json',
    }


def api_request(method, endpoint, params=None, json=None, headers=None):
    """
    Make an authenticated API request

    Args:
        method: HTTP method (GET, POST, PATCH, DELETE)
        endpoint: API endpoint (e.g., '/app/3.0/projects')
        params: Query parameters
        json: JSON body data
        headers: Additional headers

    Returns:
        dict: JSON response
    """
    url = f'{BASE_URL}{endpoint}'

    request_headers = get_headers()
    if headers:
        request_headers.update(headers)

    response = requests.request(
        method=method,
        url=url,
        params=params,
        json=json,
        headers=request_headers,
    )

    response.raise_for_status()
    return response.json()


def get(endpoint, params=None):
    """GET request helper"""
    return api_request('GET', endpoint, params=params)


def post(endpoint, data):
    """POST request helper"""
    return api_request('POST', endpoint, json=data)


def patch(endpoint, data):
    """PATCH request helper"""
    return api_request('PATCH', endpoint, json=data)


def delete(endpoint):
    """DELETE request helper"""
    return api_request('DELETE', endpoint)


def put(endpoint, data, content_type='application/octet-stream'):
    """PUT request helper (for binary uploads)"""
    headers = {'Content-Type': content_type}
    return api_request('PUT', endpoint, json=data, headers=headers)
