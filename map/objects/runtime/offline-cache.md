---
type: object
cluster: runtime
universe: live
status: verified
entity: ../../../sw.js
---

# Offline cache

The service worker caches the static application shell so an already loaded teacher workflow can continue without a network connection.

## Why this shape

Offline editing is local-first, while AI remains an online-only capability.

## Shape

- The cache name and application-shell URLs are defined in `sw.js:1-10`.
- Install, activate, and fetch handlers maintain the cache and serve cached responses. `sw.js:12-33`

## Connected to

- **owns:** static asset caching
- **owned-by:** browser application
- **joins:** [`browser-app.md`](browser-app.md), [`../verification/test-suite.md`](../verification/test-suite.md)
- **looks-like-but-is-not:** offline AI execution

## If you change this

- **Hits:** `index.html`, bundled assets, `server.mjs`, and browser journey tests
- **Does not hit:** record schema unless cached startup code changes

## Surfaces

| Surface | Role |
|---|---|
| Service worker | caches and serves static assets |
| Browser | requests application assets |

## See

- Source: [`../../../sw.js`](../../../sw.js)
