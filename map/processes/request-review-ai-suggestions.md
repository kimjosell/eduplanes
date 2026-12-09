---
type: process
status: verified
consumes: [../objects/domain/record.md, ../objects/domain/ai-suggestions.md]
produces: [../objects/domain/ai-suggestions.md]
---

# Request and review AI suggestions

The browser sends bounded classroom context to the server, receives typed suggestions, and leaves them pending until teacher review.

## Input → Movement → Output

Input is teacher-authored answers plus approved context when available. The server validates the request and provider output. Output is zero or more pending questions or possibilities in the local record.

## Why this shape

The provider is not allowed to silently become the author: the client preserves provenance and approval remains pending.

## Steps

1. The browser previews the context and requires confirmation before requesting suggestions. `app.tsx:170-178`
2. The client sends answers and approved context with a timeout. `ai.ts:1-19`
3. The server validates request fields and rejects obvious contact details. `server.mjs:45-104`
4. The client validates at most three typed items and stores them as pending. `ai.ts:21-54`

## If you change this

- **Hits:** browser UI, client/server contracts, suggestion validation, record approval, and AI tests
- **Does not hit:** backup parsing unless suggestion shape changes

## Surfaces

| Surface | Role |
|---|---|
| Teacher | confirms context and reviews output |
| Server/provider boundary | validates and mediates |

## See

- Objects: [`../objects/domain/ai-suggestions.md`](../objects/domain/ai-suggestions.md), [`../objects/runtime/server.md`](../objects/runtime/server.md)
- Source: [`../../ai.ts`](../../ai.ts)
