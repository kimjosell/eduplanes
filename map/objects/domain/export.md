---
type: object
cluster: domain
universe: live
status: verified
entity: ../../../export.ts
---

# Backup and DOCX export

Export surfaces turn a validated teacher record into a JSON backup or readable DOCX without replacing the local draft on invalid input.

## Why this shape

Validation is shared at the trust boundary so malformed or unapproved data cannot be restored or exported as if it were valid.

## Shape

- JSON backup is serialized and parsed through `exportBackup` and `importBackup`. `export.ts:9-23`
- Restore validates before calling `saveRecord`. `export.ts:25-29`
- DOCX includes teacher-authored sections and only accepted or edited suggestions. `export.ts:31-92`
- Validation checks record shape, origins, suggestion states, and approval prerequisites. `export.ts:95-149`

## Connected to

- **owns:** backup validation and document construction
- **owned-by:** teacher record
- **joins:** [`record.md`](record.md), [`../../../vendor/README.md`](../../../vendor/README.md)
- **looks-like-but-is-not:** a server-side persistence layer

## If you change this

- **Hits:** `record.ts`, browser download/restore actions in `app.tsx`, export tests, and the vendored DOCX runtime
- **Does not hit:** AI provider behavior unless the exported suggestion fields change

## Surfaces

| Surface | Role |
|---|---|
| Browser | downloads and restores backups; downloads DOCX |
| Local storage | receives a backup only after validation |
| Teacher | opens the resulting artifact |

## See

- Source: [`../../../export.ts`](../../../export.ts)
- Tests: [`../../../test/export.test.mjs`](../../../test/export.test.mjs)
