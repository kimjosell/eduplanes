---
type: object
cluster: verification
universe: live
status: verified
entity: ../../../test/
---

# Automated test suite

The Node test suite checks record lifecycle, AI boundaries, export safety, browser journeys, and local provider configuration.

## Why this shape

The tests preserve the teacher-controlled and local-first boundaries while exercising the seams that can silently break across modules.

## Shape

- `npm test` builds first and then runs Node's test runner. `../../package.json:4-7`
- Record behavior is covered in `test/record.test.mjs`; AI behavior in `test/ai.test.mjs`; export behavior in `test/export.test.mjs`; browser flow in `test/journey.test.mjs`; local configuration in `test/local-config.test.mjs`.

## Connected to

- **owns:** executable checks, not product behavior
- **owned-by:** source modules and their contracts
- **joins:** all domain and runtime cards
- **looks-like-but-is-not:** a substitute for teacher approval during pilot validation

## If you change this

- **Hits:** the source module named by the changed assertion and the `npm test` build path
- **Does not hit:** unrelated `.scratch/` planning notes unless a test contract changes

## Surfaces

| Surface | Role |
|---|---|
| Developer/CI | runs checks |
| Source modules | are exercised |

## See

- Source: [`../../../test/`](../../../test/)
- Command: [`../../../package.json`](../../../package.json)
