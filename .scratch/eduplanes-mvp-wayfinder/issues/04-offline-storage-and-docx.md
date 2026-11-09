# Offline storage and DOCX generation approach

Type: prototype
Status: resolved
Blocked by: 03-record-schema-and-states.md

## Question

Which browser storage, structured-backup, import-validation, and local DOCX-generation approach gives the MVP reliable offline editing and readable export with the least implementation risk? Identify the smallest proof needed before committing to the approach.

## Answer

For the small, single-teacher text record, use browser local storage for the current draft. Keep the complete versioned record as JSON. Export that JSON as an explicit backup, validate schema/version before import, and replace the current draft only after validation and a successful save. A failed import must leave the current draft intact.

Bundle a maintained DOCX generator with the frontend so it can create a readable document without a network request. Include the document generator and app assets in the offline app shell, served from a secure origin and cached for subsequent offline use. The prototype's hand-written ZIP code is only a feasibility probe and must not be copied into production.

The [throwaway offline prototype](../prototypes/offline-record-prototype.html) exercises save, JSON backup/restore, invalid-import rejection, and local DOCX download. The user reported that everything worked as expected in their browser. This validates the flow for the pilot, not cross-browser compatibility or production DOCX layout.

Browser storage can be cleared or evicted, so the UI must keep the local-data-loss warning and make backup easy. If record size or multiple drafts later exceed this simple model, revisit IndexedDB; neither is needed for the current one-record pilot.
