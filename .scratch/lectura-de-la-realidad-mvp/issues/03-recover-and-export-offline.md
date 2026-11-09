# 03: Recover and export a record offline

**What to build:** A teacher downloads an editable backup, restores it, and exports a readable Word-compatible document without internet.

**Blocked by:** 01 Create and save a Lectura de la realidad record.

**Status:** ready-for-agent

- [ ] JSON backup includes a version and round-trips the record, evidence labels, and review decisions.
- [ ] Import validates the file and does not overwrite the current draft on invalid input.
- [ ] Local `.docx` export works offline and preserves evidence and approval distinctions.
- [ ] A behavior test verifies restore and readable export.
