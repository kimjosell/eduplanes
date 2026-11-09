# Eduplanes MVP: Lectura de la realidad

Status: ready-for-agent

## Problem Statement

A third-grade preescolar teacher needs to examine classroom and community conditions before contributing to the NEM Programa Analítico. Creating a reviewable Lectura de la realidad record takes time; AI text can obscure the difference between observations and possibilities. Limited connectivity must not interrupt document work.

## Solution

A Spanish browser app guides one teacher through a short intake, saves the draft locally, offers optional online AI suggestions for explicit review, and exports a teacher-approved Lectura de la realidad record as `.docx`. A versioned JSON backup lets the teacher resume work. The artifact is a first-plane planning input, not a complete Programa Analítico or daily class plan.

## User Stories

1. As a teacher, I want to start a third-grade preescolar record, so that its scope is clear.
2. As a teacher, I want short questions in familiar Spanish, so that I can describe my group without learning application jargon.
3. As a teacher, I want to record aggregate learning observations, so that the record reflects what I have seen.
4. As a teacher, I want to describe family and community context, so that relevant conditions are considered.
5. As a teacher, I want to note school resources, barriers, and my teaching strengths, so that proposed situations are feasible.
6. As a teacher, I want to distinguish observations from interpretations, so that readers understand the evidence.
7. As a teacher, I want to edit and save locally, so that I can continue without internet.
8. As a teacher, I want to know that clearing browser data may erase drafts, so that I remember to back them up.
9. As a teacher, I want to request AI help when I choose, so that generation does not interrupt writing.
10. As a teacher, I want AI questions and possibilities visibly labeled, so that I do not mistake them for evidence.
11. As a teacher, I want to accept, edit, or reject each suggestion, so that the final record reflects my judgment.
12. As a teacher, I want unsupported diagnoses replaced by requests for observable evidence, so that the record remains trustworthy.
13. As a teacher, I want to keep working if AI fails, so that my document remains usable.
14. As a teacher, I want pending suggestions resolved before approval, so that they do not appear as approved conclusions.
15. As a teacher, I want an offline `.docx` export, so that I can share and edit the document elsewhere.
16. As a teacher, I want a versioned JSON backup and restore, so that I can recover the editable record.
17. As a teacher, I want a warning against entering identifying student information, so that the record stays at group level.
18. As a pilot teacher, I want to complete the flow without developer help, so that its usability can be judged fairly.
19. As a pilot observer, I want consent-based notes about confusion and trust, so that the workflow can improve.

## Implementation Decisions

- The first release serves one teacher working alone, in Spanish, for third-grade preescolar and Lectura de la realidad.
- Guided intake uses the eight Spanish questions recorded in the [intake decision](../eduplanes-mvp-wayfinder/issues/02-guided-intake-questions.md). Questions about observed learning, recurring difficulties with “¿Qué viste o escuchaste?”, and available school spaces/materials/support are required; the other five are optional. Offer “No lo sé todavía” where appropriate.
- Before the first answer, show: “Describe al grupo; no escribas nombres ni datos que permitan identificar a una niña o niño.” Keep observable evidence separate from the teacher's interpretation of its cause.
- Fixed sections are group and school context; teacher observations; teacher interpretations; resources and barriers; relevant situations or challenges; AI questions and possibilities; teacher-approved conclusions.
- Meaningful statements retain evidence labels: teacher observation, teacher interpretation, sourced external fact, or AI suggestion. External-source import is deferred.
- The [record-state decision](../eduplanes-mvp-wayfinder/issues/03-record-schema-and-states.md) defines one versioned record with phase, grade, eight intake answers, seven sections, and approval state. Each statement stores origin separately from review status. AI suggestions move from pending to accepted, edited, or rejected; their AI origin persists through teacher edits.
- The editable backup retains original AI text and teacher-revised current text. Rejected suggestions stay in backup history but are omitted from the shared DOCX. Approval requires the three required intake answers and no pending suggestions; later content edits invalidate it. A [throwaway prototype](../eduplanes-mvp-wayfinder/prototypes/record-review-state-prototype.html) explores these transitions.
- The browser keeps the single small draft in local storage. A versioned JSON backup is validated before import and must not replace the current draft on failure. A maintained DOCX generator is bundled with the frontend; the app shell and generator remain available offline after initial load. The [offline prototype](../eduplanes-mvp-wayfinder/prototypes/offline-record-prototype.html) demonstrated this flow in the user's browser.
- One backend capability generates suggestions on demand. Before sending, the UI shows the eight intake answers and teacher-approved context that will leave the device and asks for confirmation that they contain no identifying student details. Rejected suggestions, backup history, and browser metadata are excluded.
- The backend validates allowed input fields and size, returns at most three Spanish questions or possibilities, or asks for more observable context when input is insufficient. It returns no evidence or diagnosis field. The browser commits only a complete validated set as pending AI suggestions. Timeout, malformed output, and service failure leave the local record unchanged with a retryable Spanish message.
- Provider credentials remain server-side. The backend does not store draft content or log raw prompts and responses. The chosen provider's data-handling terms must be checked before the pilot. See the [AI contract decision](../eduplanes-mvp-wayfinder/issues/05-ai-suggestion-contract-and-safety.md).
- Floci is for local testing. Research identified Bedrock Runtime `Converse` as a possible adapter seam; production services and provider choice remain open.
- The UI warns about identifying student information and local draft loss.

## Testing Decisions

- Assert teacher-visible behavior and document outcomes, not internal component structure.
- The highest seam is the browser journey: intake, suggestion review, approval, backup restore, and `.docx` export, including offline and AI-failure cases.
- Focused checks cover record validation, evidence labels, suggestion transitions, JSON round-trip, readable `.docx`, and backend failure behavior.
- The repository has no application code or prior test suite to reuse.
- Pilot readiness requires a working end-to-end flow, offline restore/export, a DOCX opened in Word-compatible software, and a check of the chosen AI provider's data handling. In the pilot, five consenting third-grade preescolar teachers use aggregate context from their own groups for the same intake → AI review → approval → DOCX export → JSON restore task. An observer gives no guidance; requested help is recorded as assisted.
- Completion requires an independently produced readable DOCX, restored editable backup, and correct explanation of accepted, edited, and rejected suggestions. Count the 4-of-5 threshold only with five participants. Record hesitation, confusing language, feasibility of suggestions, and rejection reasons. Collect de-identified notes only by default, with separate consent for recordings or draft copies. See the [pilot protocol decision](../eduplanes-mvp-wayfinder/issues/07-pilot-readiness-protocol.md).

## Out of Scope

- Daily class plans, later NEM planes, other grades, accounts, collaboration, and server document storage.
- INEGI integration, automatic generation while typing, behavioral analytics, and production AWS service selection.

## Further Notes

- [SEP preescolar Programa Analítico guide](https://educacionbasica.sep.gob.mx/wp-content/uploads/2024/06/Preescolar_Programa-analitico.pdf) frames Lectura de la realidad as the first plane.
- The [Wayfinder map](../eduplanes-mvp-wayfinder/map.md) records the completed decision route. Test intake wording with teachers during the pilot.
