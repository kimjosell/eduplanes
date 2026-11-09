# 03: Recover and export a record offline

**What to build:** A teacher downloads an editable backup, restores it, and exports a readable Word-compatible document without internet.

**Blocked by:** 01 Create and save a Lectura de la realidad record.

**Status:** resolved

- [x] JSON backup includes a version and round-trips the record, evidence labels, and review decisions.
- [x] Import validates the file and does not overwrite the current draft on invalid input.
- [x] Local `.docx` export works offline and preserves evidence and approval distinctions.
- [x] A behavior test verifies restore and readable export.

## Comments

The browser downloads a versioned JSON backup and restores it only after full validation and successful local save. The bundled `docx` 9.6.1 browser build generates the document offline; reviewed AI suggestions retain their label, rejected suggestions are omitted, and draft versus approved state is visible. Combined suite: `node --test test/*.test.mjs` (7 passing). LibreOffice opened the generated DOCX and converted it to PDF. The app shell caches the generator and export module.
