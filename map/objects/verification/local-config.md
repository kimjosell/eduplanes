---
type: object
cluster: verification
universe: live
status: verified
entity: ../../../test/local-config.test.mjs
---

# Local provider configuration

The local configuration seam supplies provider credentials and model settings to the server without exposing the credential in responses.

## Why this shape

Configuration is deliberately tested through a local fake provider so credential handling and model selection can be verified without a real API call.

## Shape

- The test writes `OPENAI_API_KEY`, `OPENAI_BASE_URL`, and `PORT` into a temporary `.env`. `test/local-config.test.mjs:24-30`
- The provider must receive the bearer token and default model while the response must not echo the token. `test/local-config.test.mjs:37-41`

## Connected to

- **owns:** local configuration verification
- **owned-by:** [`server.md`](../runtime/server.md)
- **joins:** [`test-suite.md`](test-suite.md)
- **looks-like-but-is-not:** production credential storage

## If you change this

- **Hits:** `server.mjs`, `package.json`, environment loading, and local-config tests
- **Does not hit:** browser-only record behavior

## Surfaces

| Surface | Role |
|---|---|
| Temporary test process | supplies configuration |
| Fake provider | observes request headers and model |

## See

- Source: [`../../../test/local-config.test.mjs`](../../../test/local-config.test.mjs)
