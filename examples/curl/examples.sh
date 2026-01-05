#!/bin/bash

# Cinebody API v3 - cURL Examples
#
# Usage:
#   export CINEBODY_API_KEY="your-api-key"
#   ./examples.sh
#
# Or run individual functions:
#   source examples.sh
#   list_projects

BASE_URL="${CINEBODY_API_URL:-https://app-api.cinebody.com}"
API_KEY="${CINEBODY_API_KEY}"

if [ -z "$API_KEY" ]; then
    echo "Error: CINEBODY_API_KEY environment variable is required"
    exit 1
fi

# Helper function for authenticated requests
api_request() {
    local method="$1"
    local endpoint="$2"
    local data="$3"

    if [ -n "$data" ]; then
        curl -s -X "$method" \
            "${BASE_URL}${endpoint}" \
            -H "x-api-key: ${API_KEY}" \
            -H "Content-Type: application/json" \
            -d "$data"
    else
        curl -s -X "$method" \
            "${BASE_URL}${endpoint}" \
            -H "x-api-key: ${API_KEY}" \
            -H "Content-Type: application/json"
    fi
}

# ============================================
# Organizations
# ============================================

list_organizations() {
    echo "=== List Organizations ==="
    api_request GET "/app/3.0/organizations" | jq .
}

get_organization() {
    local org_id="$1"
    echo "=== Get Organization: $org_id ==="
    api_request GET "/app/3.0/organizations/${org_id}" | jq .
}

get_organization_storage() {
    local org_id="$1"
    echo "=== Get Organization Storage: $org_id ==="
    api_request GET "/app/3.0/organizations/${org_id}/storage" | jq .
}

get_organization_stats() {
    local org_id="$1"
    echo "=== Get Organization Stats: $org_id ==="
    api_request GET "/app/3.0/organizations/${org_id}/stats" | jq .
}

# ============================================
# Teams
# ============================================

list_teams() {
    echo "=== List Teams ==="
    api_request GET "/app/3.0/teams" | jq .
}

get_team() {
    local team_id="$1"
    echo "=== Get Team: $team_id ==="
    api_request GET "/app/3.0/teams/${team_id}" | jq .
}

create_team() {
    local org_id="$1"
    local name="$2"
    local description="$3"
    echo "=== Create Team ==="
    api_request POST "/app/3.0/organizations/${org_id}/teams" \
        "{\"name\": \"${name}\", \"description\": \"${description}\"}" | jq .
}

update_team() {
    local team_id="$1"
    local name="$2"
    echo "=== Update Team: $team_id ==="
    api_request PATCH "/app/3.0/teams/${team_id}" \
        "{\"name\": \"${name}\"}" | jq .
}

delete_team() {
    local team_id="$1"
    echo "=== Delete Team: $team_id ==="
    api_request DELETE "/app/3.0/teams/${team_id}"
}

get_team_stats() {
    local team_id="$1"
    echo "=== Get Team Stats: $team_id ==="
    api_request GET "/app/3.0/teams/${team_id}/stats" | jq .
}

list_team_users() {
    local team_id="$1"
    echo "=== List Team Users: $team_id ==="
    api_request GET "/app/3.0/teams/${team_id}/users" | jq .
}

# ============================================
# Projects
# ============================================

list_projects() {
    echo "=== List Projects ==="
    api_request GET "/app/3.0/projects" | jq .
}

get_project() {
    local project_id="$1"
    echo "=== Get Project: $project_id ==="
    api_request GET "/app/3.0/projects/${project_id}" | jq .
}

find_project_by_join_code() {
    local join_code="$1"
    echo "=== Find Project by Join Code: $join_code ==="
    api_request GET "/app/3.0/project?joinCode=${join_code}" | jq .
}

create_project() {
    local team_id="$1"
    local title="$2"
    local description="$3"
    echo "=== Create Project ==="
    api_request POST "/app/3.0/projects" \
        "{\"teamId\": \"${team_id}\", \"title\": \"${title}\", \"description\": \"${description}\", \"orientation\": \"landscape\", \"shootType\": \"event\", \"type\": \"standard\"}" | jq .
}

update_project() {
    local project_id="$1"
    local title="$2"
    echo "=== Update Project: $project_id ==="
    api_request PATCH "/app/3.0/projects/${project_id}" \
        "{\"title\": \"${title}\"}" | jq .
}

delete_project() {
    local project_id="$1"
    echo "=== Delete Project: $project_id ==="
    api_request DELETE "/app/3.0/projects/${project_id}"
}

get_project_stats() {
    local project_id="$1"
    echo "=== Get Project Stats: $project_id ==="
    api_request GET "/app/3.0/projects/${project_id}/stats" | jq .
}

check_join_code() {
    local join_code="$1"
    echo "=== Check Join Code Availability: $join_code ==="
    api_request GET "/app/3.0/checkProjectCode?joinCode=${join_code}" | jq .
}

generate_join_code() {
    echo "=== Generate New Join Code ==="
    api_request GET "/app/3.0/getProjectCode" | jq .
}

get_shot_types() {
    echo "=== Get Shot Types ==="
    api_request GET "/app/3.0/shotTypes" | jq .
}

get_project_templates() {
    echo "=== Get Project Templates ==="
    api_request GET "/app/3.0/projectTemplates" | jq .
}

# ============================================
# Clips & Media Files
# ============================================

list_project_clips() {
    local project_id="$1"
    echo "=== List Project Clips: $project_id ==="
    api_request GET "/app/3.0/projects/${project_id}/clips" | jq .
}

get_download_url() {
    local media_file_id="$1"
    echo "=== Get Download URL: $media_file_id ==="
    api_request GET "/app/3.0/mediaFiles/${media_file_id}/download" | jq .
}

update_media_file() {
    local media_file_id="$1"
    local status="$2"
    echo "=== Update Media File: $media_file_id ==="
    api_request PATCH "/app/3.0/mediaFiles/${media_file_id}" \
        "{\"status\": \"${status}\"}" | jq .
}

delete_media_file() {
    local media_file_id="$1"
    echo "=== Delete Media File: $media_file_id ==="
    api_request DELETE "/app/3.0/mediaFiles/${media_file_id}"
}

list_project_shots() {
    local project_id="$1"
    echo "=== List Project Shots: $project_id ==="
    api_request GET "/app/3.0/projects/${project_id}/shots" | jq .
}

# ============================================
# Uploads
# ============================================

get_upload_urls() {
    local project_id="$1"
    local size_bytes="$2"
    echo "=== Get Upload URLs: $project_id ==="
    api_request GET "/app/3.0/projects/${project_id}/upload?contentType=video/mp4&ext=mp4&type=clip&sizeBytes=${size_bytes}" | jq .
}

# Note: Completing uploads requires additional steps (uploading to S3 and collecting ETags)
# See JavaScript or Python examples for the full upload workflow

# ============================================
# Main - Run examples
# ============================================

main() {
    echo "Cinebody API v3 - cURL Examples"
    echo "================================"
    echo ""

    # List organizations
    list_organizations
    echo ""

    # List teams
    list_teams
    echo ""

    # List projects
    list_projects
    echo ""

    # Get shot types
    get_shot_types
    echo ""

    echo "================================"
    echo "Examples complete!"
    echo ""
    echo "For more specific operations, source this file and call functions directly:"
    echo "  source examples.sh"
    echo "  get_project YOUR_PROJECT_ID"
    echo "  list_project_clips YOUR_PROJECT_ID"
}

# Run main if script is executed directly (not sourced)
if [ "${BASH_SOURCE[0]}" == "${0}" ]; then
    main
fi
