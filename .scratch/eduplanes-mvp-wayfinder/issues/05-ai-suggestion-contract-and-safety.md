# AI suggestion contract and safety boundary

Type: grilling
Status: resolved
Blocked by: 01-nem-artifact-boundary.md, 03-record-schema-and-states.md

## Question

What single online AI capability should the MVP expose, and what request/response contract, input filtering, refusal behavior, timeout handling, and response validation are required so AI suggestions cannot masquerade as evidence or unsupported diagnosis?

## Answer

Expose one on-demand backend capability: generate up to three AI questions or possibilities from the current, non-identifying Lectura de la realidad context. The browser sends only the eight intake answers and teacher-approved context needed for this request. It excludes rejected suggestions, backup/review history, and browser metadata.

Before sending, show the teacher exactly what will leave the device and ask them to confirm it contains no student-identifying details. The backend independently validates the request shape, size, and allowed fields. Such validation does not guarantee that arbitrary free text is de-identified; do not make that claim.

A successful response contains no more than three discrete Spanish items, each typed as a question or possibility. It does not contain an evidence or diagnosis field. The browser adds the complete validated set as pending AI suggestions; no item is treated as an observation, interpretation, or approved conclusion. If context is insufficient, return a clear request for observable information rather than inventing a problem.

Timeout, service failure, or invalid AI output shows a Spanish retryable message and leaves the local record unchanged. Do not keep a partially returned set. The backend does not persist draft content or log raw prompts and responses. Verify the chosen provider's data-handling terms before the teacher pilot.

The user approved all six rules in the conversation. Exact transport schema and provider choice can follow these constraints during implementation.
