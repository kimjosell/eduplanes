# 02: Review and approve AI suggestions

**What to build:** A teacher reviews sample suggestions in the record, accepts, edits, or rejects each, and approves only after all suggestions are handled. This slice can use local sample suggestions before online generation exists.

**Blocked by:** 01 Create and save a Lectura de la realidad record.

**Status:** ready-for-agent

- [ ] Every sample suggestion is visibly labeled as AI-origin and pending.
- [ ] Accept, edit, and reject produce distinct teacher-visible results without relabeling an unedited AI claim as teacher observation.
- [ ] Pending suggestions block approval; reviewed suggestions do not.
- [ ] The approved record identifies the teacher's conclusions separately from AI suggestions.
- [ ] Behavior tests cover all review paths and the approval gate.
