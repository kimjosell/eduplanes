# Record schema and review states

Type: grilling
Status: resolved
Blocked by: 01-nem-artifact-boundary.md, 02-guided-intake-questions.md

## Question

What is the smallest versioned record model that preserves the seven document sections, evidence labels, AI suggestion status, teacher edits, final approval, target grade, and NEM phase? Define the state transitions for unreviewed, accepted, edited, rejected, and approved content.

## Answer

Use one versioned Lectura de la realidad record with the fixed NEM phase, third-grade preescolar target, eight intake answers, statements assigned to the seven document sections, and a record approval state.

Each statement keeps its origin separately from its review status. Origins are teacher observation, teacher interpretation, sourced external fact (reserved for future use), and AI suggestion. AI suggestions move from pending to accepted, edited, or rejected. Accepting or editing a suggestion never converts its origin into teacher observation. An edited suggestion retains its original AI text and current teacher-revised text in the editable backup.

Rejected suggestions remain in the structured backup for review history but are omitted from the shared DOCX. The shared document uses current text for edited suggestions; it does not show the superseded AI draft.

Approval requires the three required intake answers and no pending suggestions. Any later content edit invalidates approval until the teacher approves the current record again. The user approved all five rules in the conversation.
