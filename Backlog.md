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
