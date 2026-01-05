# Backlog

## Upload API - UserId Parameter Not Being Read

**Status:** Open
**Priority:** High
**Date Identified:** 2026-01-05

### Issue

The `/app/3.0/projects/:projectId/upload` endpoint returns a 500 SERVER_ERROR when called with an API key, even when all required parameters are provided.

### Root Cause

Backend logs show:
```
WHERE parameter "UserId" has invalid "undefined" value
```

The `userId` query parameter IS being sent correctly (visible in `multiValueQueryStringParameters`):
```js
userId: [ 'de3c1642-6405-470d-9dba-8bd4e8ecdc3b', [length]: 1 ]
```

But the backend handler is not reading it from the query string. The code is likely looking for:
- `req.body.UserId` instead of `req.query.userId`
- Or a different parameter name (capital `UserId` vs lowercase `userId`)

### Steps to Reproduce

```bash
curl "https://app-api.cinebody.com/app/3.0/projects/{projectId}/upload?contentType=video/mp4&ext=mp4&type=clip&sizeBytes=1000000&userId={validUserId}" \
  -H "x-api-key: {apiKey}"
```

Returns:
```json
{"status":"failure","code":"SERVER_ERROR","reason":"An unknown error occurred in the API.","friendlyReason":"Something went wrong here. Please try again."}
```

### Expected Behavior

Should return signed S3 URLs for multipart upload:
```json
{
  "signedUrls": ["..."],
  "chunkSizeBytes": 5242880,
  "filename": "generated-filename.mp4"
}
```

### Fix Required

1. Check the upload route handler in the backend
2. Ensure `userId` is being read from `req.query.userId` (or wherever query params are accessed)
3. Verify the parameter name matches (case-sensitive: `userId` vs `UserId`)

### Affected Functionality

- API-based video uploads are completely broken for API key authentication
- The quickstart app's "Upload Now" button cannot function until this is fixed

---

## Feature: Embeddable Iframe Clips Scroller

**Status:** Planned
**Priority:** Medium
**Date Added:** 2026-01-05
**Last Updated:** 2026-01-05

### Overview

Allow users to export the clips scroller as an embeddable iframe for use on external websites, secured via scoped embed tokens.

### Usage Example

```html
<iframe
  src="https://your-domain.com/embed?token=embed_tk_a1b2c3d4...&theme=dark&speed=30"
  width="100%"
  height="400"
/>
```

---

## Authentication: Embed Token System

### Token Design Decisions

| Aspect | Decision | Rationale |
|--------|----------|-----------|
| **Scope** | Single project per token | Simplest and most secure |
| **Lifetime** | 90 days, revocable | Balance between convenience and security |
| **Format** | Opaque token (DB lookup) | Easy revocation, no JWT complexity |
| **Permissions** | Read-only clips access | Minimal surface area |

### Token Format

```
embed_tk_<32-character-random-string>
```

Example: `embed_tk_a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6`

### Database Schema

```sql
CREATE TABLE embed_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  token VARCHAR(64) UNIQUE NOT NULL,
  project_id UUID NOT NULL REFERENCES projects(id),
  organization_id UUID NOT NULL REFERENCES organizations(id),
  created_by UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  expires_at TIMESTAMP NOT NULL,
  revoked_at TIMESTAMP NULL,
  last_used_at TIMESTAMP NULL,
  use_count INTEGER DEFAULT 0,
  label VARCHAR(255) NULL  -- Optional friendly name like "Marketing Site"
);

CREATE INDEX idx_embed_tokens_token ON embed_tokens(token);
CREATE INDEX idx_embed_tokens_project ON embed_tokens(project_id);
```

---

## Backend API Endpoints

### 1. Generate Embed Token

```
POST /app/3.0/embed-tokens
Authorization: x-api-key

Request:
{
  "projectId": "uuid",
  "label": "Marketing Website",      // optional
  "expiresInDays": 90                // optional, default 90
}

Response:
{
  "id": "uuid",
  "token": "embed_tk_a1b2c3d4...",
  "projectId": "uuid",
  "expiresAt": "2026-04-05T00:00:00Z",
  "label": "Marketing Website",
  "embedUrl": "https://app.cinebody.com/embed?token=embed_tk_a1b2c3d4..."
}
```

### 2. List Embed Tokens

```
GET /app/3.0/embed-tokens?projectId={projectId}
Authorization: x-api-key

Response:
{
  "tokens": [
    {
      "id": "uuid",
      "token": "embed_tk_a1b2...p6",  // partially masked
      "projectId": "uuid",
      "label": "Marketing Website",
      "createdAt": "2026-01-05T...",
      "expiresAt": "2026-04-05T...",
      "lastUsedAt": "2026-01-10T...",
      "useCount": 1523,
      "isRevoked": false
    }
  ]
}
```

### 3. Revoke Embed Token

```
DELETE /app/3.0/embed-tokens/:tokenId
Authorization: x-api-key

Response:
{
  "success": true,
  "message": "Token revoked"
}
```

### 4. Fetch Clips (Embed Endpoint)

```
GET /app/3.0/embed/clips?token={embedToken}&page=1&limit=20

Response:
{
  "clips": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "hasMore": true
  },
  "project": {
    "id": "uuid",
    "name": "Project Name"  // For optional display
  }
}

Errors:
- 401: Invalid or expired token
- 403: Token revoked
- 404: Project not found
```

---

## Token Validation Flow

```
Request: GET /embed/clips?token=embed_tk_xxx
                │
                ▼
        ┌───────────────┐
        │ Token exists? │──No──▶ 401 Invalid Token
        └───────┬───────┘
                │ Yes
                ▼
        ┌───────────────┐
        │   Expired?    │──Yes─▶ 401 Token Expired
        └───────┬───────┘
                │ No
                ▼
        ┌───────────────┐
        │   Revoked?    │──Yes─▶ 403 Token Revoked
        └───────┬───────┘
                │ No
                ▼
        Update last_used_at & use_count
                │
                ▼
        Return clips for token.project_id
```

---

## Frontend Implementation

### New Route: `/embed`

Standalone page with minimal UI:
- No header, no login, no controls
- Just the `ClipGrid` component
- Reads token and display params from URL
- Applies theme via `data-theme` attribute

### URL Parameters

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `token` | string | **required** | Embed token for authentication |
| `theme` | `light` \| `dark` | `dark` | Color theme |
| `speed` | number | `30` | Scroll animation duration (seconds) |
| `orientation` | `horizontal` \| `vertical` | `vertical` | Clip card layout |
| `fillMode` | `cover` \| `contain` \| `fill` | `cover` | Video fill behavior |

### Embed Page Component Structure

```
/embed?token=xxx&theme=dark
        │
        ▼
┌─────────────────────────────────┐
│  EmbedPage                      │
│  ┌───────────────────────────┐  │
│  │  ClipGrid                 │  │
│  │  (reused from main app)   │  │
│  │                           │  │
│  │  - Fetches via embed API  │  │
│  │  - No auth header         │  │
│  │  - Token in query param   │  │
│  └───────────────────────────┘  │
│                                 │
│  ┌───────────────────────────┐  │
│  │ "Powered by Cinebody"     │  │  ← Optional watermark
│  └───────────────────────────┘  │
└─────────────────────────────────┘
```

### Embed Code Generator UI

Add to main app when viewing a project:

```
┌─────────────────────────────────────────────┐
│  Embed This Project                         │
├─────────────────────────────────────────────┤
│  Label: [Marketing Site________]            │
│                                             │
│  Theme:  ◉ Dark  ○ Light                    │
│  Speed:  [30] seconds                       │
│  Size:   ○ Small  ◉ Medium  ○ Large         │
│                                             │
│  [Generate Embed Code]                      │
│                                             │
│  ┌───────────────────────────────────────┐  │
│  │ <iframe src="https://app.cinebody... │  │
│  │   width="100%" height="400" />       │  │
│  └───────────────────────────────────────┘  │
│                                             │
│  [Copy to Clipboard]                        │
└─────────────────────────────────────────────┘
```

---

## Security Considerations

| Concern | Mitigation |
|---------|------------|
| Token leakage | Tokens are scoped to single project, read-only |
| Brute force | Rate limit `/embed/clips` endpoint (100 req/min per IP) |
| Token enumeration | Use cryptographically random 32-char tokens |
| Stolen tokens | 90-day expiry + revocation capability |
| Iframe clickjacking | Set `X-Frame-Options: ALLOWALL` only for `/embed` route |

---

## Implementation Phases

### Phase 1: Backend Token System
- [ ] Create `embed_tokens` database table
- [ ] Implement `POST /embed-tokens` (generate)
- [ ] Implement `GET /embed-tokens` (list)
- [ ] Implement `DELETE /embed-tokens/:id` (revoke)
- [ ] Implement `GET /embed/clips` (public endpoint with token validation)

### Phase 2: Frontend Embed Page
- [ ] Create `/embed` route in React app
- [ ] Build `EmbedPage` component (minimal wrapper)
- [ ] Modify `ClipGrid` to accept token-based fetching
- [ ] Add URL parameter parsing for theme/speed/orientation
- [ ] Test cross-origin iframe embedding

### Phase 3: Embed Code Generator
- [ ] Add "Embed" button/modal to project view
- [ ] Build form for customization options
- [ ] Generate and display iframe snippet
- [ ] Copy-to-clipboard functionality

### Phase 4: Token Management UI
- [ ] List active tokens for a project
- [ ] Show usage stats (last used, request count)
- [ ] Revoke tokens from UI
