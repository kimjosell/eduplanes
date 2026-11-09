# 02: Review and approve AI suggestions

**What to build:** A teacher reviews sample suggestions in the record, accepts, edits, or rejects each, and approves only after all suggestions are handled. This slice can use local sample suggestions before online generation exists.

**Blocked by:** 01 Create and save a Lectura de la realidad record.

**Status:** resolved

- [x] Every sample suggestion is visibly labeled as AI-origin and pending.
- [x] Accept, edit, and reject produce distinct teacher-visible results without relabeling an unedited AI claim as teacher observation.
- [x] Pending suggestions block approval; reviewed suggestions do not.
- [x] The approved record identifies the teacher's conclusions separately from AI suggestions.
- [x] Behavior tests cover all review paths and the approval gate.

## Comments

Implemented in the browser record flow with local sample suggestions. AI origin and original text survive editing and reopening; conclusions remain a separate teacher field. Verified with `node --test test/record.test.mjs` (4 passing), `node --check app.mjs`, and `git diff --check`. Manual browser accessibility and offline checks remain for integration verification.
