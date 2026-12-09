# 01: Protect Lectura de la realidad record lifecycle contracts

**What to build:** A focused automated test slice that protects a teacher's ability to reopen legacy local drafts, rejects incompatible saved data safely, and prevents approval when required answers contain only whitespace.

**Blocked by:** None (can start immediately)

**Status:** resolved

- [x] A legacy local draft with string-shaped answers reopens in the current answer structure while preserving its text and evidence origins.
- [x] Incompatible saved data is rejected with an error instead of being silently replaced by a new blank record.
- [x] A record with whitespace-only required answers cannot be approved.
- [x] Existing record lifecycle tests remain passing.
- [x] The full `npm test` command passes.

## Answer

Added the three contracts to the existing module-level record tests. No production code, configuration, dependencies, or unrelated dirty files were changed.

Context pointer: The record lifecycle contracts are protected by the automated test suite; see [the test-suite verification card](../../../../map/objects/verification/test-suite.md).
