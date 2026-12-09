---
type: object
cluster: domain
universe: live
status: verified
entity: ../../../record.ts
---

# Teacher record (`record.ts`)

The local Eduplanes record stores the teacher's Lectura de la realidad draft, provenance, AI suggestions, and approval state.

## Why this shape

Observations and interpretations stay labeled so AI suggestions remain distinguishable from teacher-authored content and approval can be enforced.

## Shape

- `version`, `phase`, `grade`, `answers`, `sections`, `suggestions`, and `approval` are created together. `record.ts:25-44`
- Required answers are `learning`, `difficulties`, and `resources`. `record.ts:23`
- A record is persisted under the `eduplanes-record-v1` local-storage key. `record.ts:1,123-125`
- Approval requires required answers and no pending suggestions. `record.ts:112-121`

## Connected to

- **owns:** answer and section origins, suggestion review state, approval state
- **owned-by:** browser application state
- **joins:** [`ai-suggestions.md`](ai-suggestions.md), [`export.md`](export.md)
- **looks-like-but-is-not:** the future planning artifact described in `.scratch/`; this is the current Lectura de la realidad input

## If you change this

- **Hits:** `app.tsx`, `ai.ts`, `export.ts`, and record/export/journey tests
- **Does not hit:** server provider configuration unless the request crosses the API payload

## Surfaces

| Surface | Role |
|---|---|
| Browser local storage | reads and writes the draft |
| `app.tsx` | edits and displays it |
| `export.ts` | validates, backs up, restores, and exports it |

## See

- Source: [`../../../record.ts`](../../../record.ts)
- Tests: [`../../../test/record.test.mjs`](../../../test/record.test.mjs)
