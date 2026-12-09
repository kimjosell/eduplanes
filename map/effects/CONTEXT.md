# effects - change-impact routing

One job: choose the first-order cards to open before changing a named area. This file is a catalog, not a copied dependency waterfall.

## If changing...

| Change | Open first | Then verify |
|---|---|---|
| record fields, origins, or approval | [`../objects/domain/record.md`](../objects/domain/record.md) | `test/record.test.mjs`, `test/export.test.mjs`, `app.tsx` |
| AI request or response shape | [`../objects/domain/ai-suggestions.md`](../objects/domain/ai-suggestions.md) | `server.mjs`, `ai.ts`, `test/ai.test.mjs` |
| backup or DOCX output | [`../objects/domain/export.md`](../objects/domain/export.md) | `record.ts`, `app.tsx`, `test/export.test.mjs` |
| browser or offline behavior | [`../objects/runtime/browser-app.md`](../objects/runtime/browser-app.md), [`../objects/runtime/offline-cache.md`](../objects/runtime/offline-cache.md) | `server.mjs`, `test/journey.test.mjs` |
| provider configuration | [`../objects/runtime/server.md`](../objects/runtime/server.md), [`../objects/verification/local-config.md`](../objects/verification/local-config.md) | `test/local-config.test.mjs`, `test/ai.test.mjs` |
| test or build command | [`../objects/verification/test-suite.md`](../objects/verification/test-suite.md) | `package.json`, affected source card |

## Outside consumers

No external consumers were identified in the repository inventory. Before changing paths or environment names, ask the owner about deployment settings, scheduled jobs, and other repositories; record any discovered consumer on the affected card.

## Check

Run `python -I _tools/links.py` from `map/`. A broken link or missing source path stops the map update.
