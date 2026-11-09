# 01: Create and save a Lectura de la realidad record

**What to build:** A teacher starts a third-grade preescolar record, answers a short Spanish guided intake, and continues editing a locally saved draft without internet.

**Blocked by:** None (can start immediately after the relevant Wayfinder decisions are resolved).

**Status:** resolved

- [x] The intake covers classroom observations, family/community context, and resources/barriers in teacher-friendly Spanish.
- [x] The record uses the fixed sections and distinguishes teacher observation from interpretation.
- [x] A local draft survives closing and reopening the browser and remains editable offline.
- [x] The UI warns against identifying student information and explains local data-loss risk.
- [x] A behavior test verifies local save and reopening through the public record interface.

## Comments

- Implemented as a static Spanish page with eight intake questions, fixed record sections, browser storage, and a cached offline shell. Run locally with `python3 -m http.server 8000` and open `http://localhost:8000`.
- Evidence: `node --test test/record.test.mjs` passes; `node --check app.mjs` and `node --check sw.js` pass. The test saves, reopens, edits, and reopens a draft through the public record interface. Offline browser behavior has not been manually verified yet.
