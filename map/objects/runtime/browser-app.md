---
type: object
cluster: runtime
universe: live
status: verified
entity: ../../../app.tsx
---

# Browser application

The React browser surface edits the local record, requests reviewable AI suggestions, and exposes backup, restore, and DOCX actions.

## Why this shape

The browser is the user-controlled boundary: it confirms the context before sending it and keeps editing available offline.

## Shape

- Loads from `localStorage`, persists on form input, and registers `sw.js`. `app.tsx:14-16`
- Confirms the answers and approved context before requesting AI suggestions. `app.tsx:17`
- Disables editing when the saved draft is incompatible until a backup is restored. `app.tsx:14,21`

## Connected to

- **owns:** user interaction and status feedback
- **owned-by:** browser runtime
- **joins:** [`../domain/record.md`](../domain/record.md), [`../domain/ai-suggestions.md`](../domain/ai-suggestions.md), [`server.md`](server.md)
- **looks-like-but-is-not:** a server-rendered persistence layer

## If you change this

- **Hits:** domain modules, browser journey tests, backup/export actions, and service-worker registration
- **Does not hit:** provider credentials unless the request payload or API path changes

## Surfaces

| Surface | Role |
|---|---|
| Teacher browser | reads and writes the draft |
| `localStorage` | persists the draft locally |

## See

- Source: [`../../../app.tsx`](../../../app.tsx)
- Tests: [`../../../test/journey.test.mjs`](../../../test/journey.test.mjs)
