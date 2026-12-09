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

- Loads from `localStorage`, saves form input after a short pause (and before every action or when the page is hidden), and registers `sw.js`. `app.tsx:125,149-165,240`
- Shows the answers and approved context in a preview dialog and requires a no-identifying-data checkbox before requesting AI suggestions. `app.tsx:170-178`
- Shows only a restore option when the saved draft is incompatible, until a backup is opened. `app.tsx:193,216`
- Loads the DOCX library only on first export. `app.tsx:60-67`
- Layout reflows without sideways scrolling from 1280px down to 320px wide (100% to 400% browser zoom); the AI preview dialog keeps its confirmation and send button pinned on short windows. `index.html`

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
