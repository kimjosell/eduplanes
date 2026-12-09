# Record lifecycle test coverage

Status: ready-for-agent

## Problem Statement

A teacher's Lectura de la realidad record is stored locally and may outlive changes to the record format. The existing automated tests cover the main save, review, and approval flows, but they do not explicitly protect legacy draft migration, safe rejection of incompatible saved data, or the treatment of blank required answers containing only whitespace.

## Solution

Extend the existing module-level record tests to verify those three externally visible contracts. Legacy local drafts should reopen in the current record shape, incompatible drafts should be rejected without being silently replaced, and a record with whitespace-only required answers should remain unapproved.

## User Stories

1. As a teacher, I want an older local draft to reopen after an application update, so that I do not lose work because the record shape changed.
2. As a teacher, I want my saved observations and interpretations to remain available after migration, so that reopening preserves my planning context.
3. As a teacher, I want incompatible local data to be rejected clearly, so that corrupted data is not mistaken for a new blank draft.
4. As a teacher, I want incompatible data not to overwrite or silently replace my existing draft, so that a validation failure cannot destroy access to my work.
5. As a teacher, I want a required answer containing only spaces to count as unanswered, so that an apparently complete record cannot be approved accidentally.
6. As a teacher, I want approval to continue requiring meaningful answers after reopening or editing, so that the approved record reflects actual classroom information.
7. As a maintainer, I want record lifecycle contracts represented by focused automated tests, so that changes to persistence or approval behavior fail close to their cause.
8. As a maintainer, I want the tests to use the existing record interface, so that they verify behavior rather than implementation details.

## Implementation Decisions

- Extend the existing record module test seam; do not introduce a new harness or test dependency.
- Cover legacy answer migration through the public record-loading behavior.
- Cover incompatible saved data through the public record-loading behavior and assert that it throws.
- Cover whitespace-only required answers through the public approval behavior and assert that approval is rejected.
- Make no production-code, schema, configuration, export, or dependency changes.
- Preserve the existing local-first and teacher-controlled boundaries described by the local-first document workflow and reviewable AI-assisted artifact decisions.

## Testing Decisions

- Tests assert observable record outcomes and errors, not private helpers or implementation steps.
- The module under test is the record lifecycle contract: create, load, save, review, and approve.
- The existing record tests are the prior art; they already use Node's built-in test runner, strict assertions, an in-memory storage double, and Spanish domain examples.
- The test command remains `npm test`, which builds the project before running the Node test suite.
- The new cases should be small and independent so a failure identifies one lifecycle contract.

## Out of Scope

- New product behavior or changes to record migration logic.
- Browser journey coverage, export coverage, AI suggestion coverage, or local provider configuration coverage.
- New fixtures, dependencies, test frameworks, configuration, or production modules.
- Recovery of arbitrary corrupted data or automatic repair of incompatible drafts.

## Further Notes

The current implementation already contains migration and validation behavior for these cases. This spec records the contracts so future changes cannot remove them unnoticed.
