---
type: object
cluster: runtime
universe: live
status: verified
entity: ../../../server.mjs
---

# Suggestion server

The Node server serves the browser assets and mediates the `/api/suggestions` request to the configured OpenAI-compatible provider.

## Why this shape

Keeping the provider credential server-side prevents the browser from receiving it, while request and response validation limits the trust boundary.

## Shape

- The server loads `.env`-style configuration and defaults the model to `gpt-5-mini`. `server.mjs:1-35`
- The API accepts only the expected answer payload and approved context, rejecting obvious contact details. `server.mjs:45-104`
- Provider failures return a generic retryable response without echoing classroom context. `server.mjs:105-130`

## Connected to

- **owns:** HTTP boundary and provider call
- **owned-by:** Node runtime
- **joins:** [`browser-app.md`](browser-app.md), [`../domain/ai-suggestions.md`](../domain/ai-suggestions.md)
- **looks-like-but-is-not:** a database or durable record store

## If you change this

- **Hits:** `ai.ts`, local configuration, server/AI tests, and deployment environment variables
- **Does not hit:** local backup restoration unless the endpoint contract changes

## Surfaces

| Surface | Role |
|---|---|
| Browser | sends suggestion requests |
| OpenAI-compatible provider | receives the bounded request |

## See

- Source: [`../../../server.mjs`](../../../server.mjs)
- Tests: [`../../../test/ai.test.mjs`](../../../test/ai.test.mjs)
