# 05: Verify the complete teacher workflow

**What to build:** Make the complete five-step journey demonstrably ready for an unassisted teacher trial.

**Blocked by:** 01 Create and save a Lectura de la realidad record; 02 Review and approve AI suggestions; 03 Recover and export a record offline; 04 Generate safe AI suggestions online.

**Status:** resolved

- [x] A teacher can complete intake, request suggestions, review them, approve, and export without developer intervention in headless Chrome.
- [x] The cached shell reloads offline; the existing record remains available and DOCX generation still works when AI is unreachable.
- [x] A backup restores the editable record and LibreOffice opens the exported `.docx`.
- [x] A browser integration test covers the journey and keeps rejected AI text out of the shared document.

## Comments

Headless Chrome exercised the page against the local HTTP server with a deterministic suggestion provider: required intake, confirmed AI request, edit/reject, approval, JSON backup/restore, DOCX export, offline reload, offline DOCX generation, and retryable AI failure without changing approval or suggestions. The test inspected the downloaded DOCX XML for edited and rejected content. `npm test`: 13 passed, 0 failed. A separate DOCX opened in LibreOffice and converted to PDF and text; the extracted text contained the expected Spanish headings and answers.

This verifies a developer-run journey. It does not establish pilot readiness: provider data-handling terms and live Bedrock/Floci behavior remain unchecked, and no teacher completed an unassisted trial.
