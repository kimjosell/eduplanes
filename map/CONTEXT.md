# Eduplanes system map - how to walk the repository

The map turns Eduplanes' durable nouns and real movements into a checked change-impact graph. The repository's TypeScript, JavaScript, tests, ADRs, and glossary remain the source of truth.

## Universes

- `live`: implemented behavior cited from source files and tests.
- `leftover`: present but not the primary path; touch only when the change reaches it.
- `ghost`: proposed or documented behavior not wired into the running product.

## Clusters

| Cluster | Job | Entry |
|---|---|---|
| Domain | record shape, AI suggestion contract, and export validation | [`objects/domain/_index.md`](objects/domain/_index.md) |
| Runtime | browser, server, and offline-cache surfaces | [`objects/runtime/_index.md`](objects/runtime/_index.md) |
| Verification | tests and local configuration behavior | [`objects/verification/_index.md`](objects/verification/_index.md) |

## Working rule

Open this file, the relevant cluster index, and the relevant card before editing. Use [`effects/CONTEXT.md`](effects/CONTEXT.md) to choose the first-order callers and tests to inspect. Run `python -I _tools/links.py` from `map/` after changing map links or inputs; regenerate indexes with `python -I _tools/index.py objects/domain objects/runtime objects/verification processes`.
