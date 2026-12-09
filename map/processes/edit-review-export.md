---
type: process
status: verified
consumes: [../objects/domain/record.md]
produces: [../objects/domain/export.md]
---

# Edit, review, and export a record

The teacher edits the local record, reviews AI items when present, approves the record, and exports a backup or DOCX.

## Input → Movement → Output

Input is a browser-local record. The browser persists edits and the domain functions enforce review and approval. Output is a validated JSON backup or readable DOCX.

## Why this shape

Approval is a deliberate gate: exported suggestions include only accepted or edited items, and invalid backups cannot replace the current draft.

## Steps

1. Form input saves the record after a short pause and resets approval when text changed. `app.tsx:149-160,240`
2. `approveRecord` requires required answers and no pending suggestions. `record.ts:112-121`
3. Export validates before serializing, restoring, or creating DOCX. `export.ts:9-35`
4. DOCX includes only reviewed suggestions. `export.ts:78-92`

## If you change this

- **Hits:** record, app, export, journey, record, and export tests
- **Does not hit:** provider request behavior unless approval context changes

## Surfaces

| Surface | Role |
|---|---|
| Teacher | edits and approves |
| Browser | persists and exports |

## See

- Objects: [`../objects/domain/record.md`](../objects/domain/record.md), [`../objects/domain/export.md`](../objects/domain/export.md)
- Source: [`../../app.tsx`](../../app.tsx)
