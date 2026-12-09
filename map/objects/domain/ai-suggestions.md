---
type: object
cluster: domain
universe: live
status: verified
entity: ../../../ai.ts
---

# AI suggestions

AI suggestions are bounded questions or possibilities that enter the record as pending, reviewable items.

## Why this shape

The client validates the provider response and preserves teacher approval as the gate before suggestions affect the exported artifact.

## Shape

- At most three items are accepted; each item has only `kind` and `text`. `ai.ts:21-40`
- `kind` is `question` or `possibility`; text is non-empty and at most 500 characters. `ai.ts:28-35`
- Stored items add an ID, `origin: "ai-suggestion"`, original text, editable text, and `review: "pending"`. `ai.ts:43-54`

## Connected to

- **owns:** client-side response contract and pending suggestion creation
- **owned-by:** teacher record
- **joins:** [`record.md`](record.md), [`../../../server.mjs`](../../../server.mjs)
- **looks-like-but-is-not:** teacher interpretation or an approved conclusion

## If you change this

- **Hits:** `record.ts`, `app.tsx`, `export.ts`, `server.mjs`, and AI tests
- **Does not hit:** offline backup parsing unless the serialized record shape changes

## Surfaces

| Surface | Role |
|---|---|
| Browser client | sends approved context and stores pending results |
| Server API | validates provider output before returning it |
| Teacher | reviews, edits, accepts, or rejects each item |

## See

- Source: [`../../../ai.ts`](../../../ai.ts)
- Tests: [`../../../test/ai.test.mjs`](../../../test/ai.test.mjs)
