# Eduplanes MVP implementation route

## Destination

Produce a handoff-ready implementation plan for the Eduplanes MVP: a browser-first Spanish web app that lets one third-grade preescolar teacher create, review, recover, and export a teacher-approved Lectura de la realidad record, with optional online AI suggestions.

The destination is reached when the remaining product, domain, safety, and technical decisions are resolved and the existing implementation issues can be executed without reopening foundational questions.

## Notes

- Domain: Eduplanes, NEM Programa Analítico, Lectura de la realidad.
- Consult [GLOSSARY.md](../../GLOSSARY.md) and relevant ADRs before resolving tickets.
- Use the existing [MVP spec](../lectura-de-la-realidad-mvp/spec.md) as the current baseline; update it when a decision changes the route.
- This map plans work. It does not implement the application.
- Local Markdown tracker conventions apply; ticket `Blocked by:` lines express dependencies.

## Decisions so far

<!-- Closed tickets will be indexed here by title, not by bare number. -->

- [Floci integration seam for local development](issues/06-floci-integration-seam.md): Use only Floci Bedrock Runtime `Converse` through the backend adapter; keep Floci local/test-only and defer AWS hosting services.

- [NEM artifact boundary and acceptance language](issues/01-nem-artifact-boundary.md): The minimum record covers community, group learning, school/community conditions, and teacher strengths, while remaining a teacher-reviewed first-plane input rather than a complete Programa Analítico or daily plan.

- [Guided intake questions and teacher language](issues/02-guided-intake-questions.md): Eight Spanish questions cover group observations, community context, and resources; three are required, with observable evidence and privacy prompts.

- [Record schema and review states](issues/03-record-schema-and-states.md): One versioned record preserves statement origin and review status separately; rejected suggestions stay in backup, and edits invalidate approval.

- [Offline storage and DOCX generation approach](issues/04-offline-storage-and-docx.md): A browser draft plus validated JSON backup and bundled DOCX export worked in the prototype; the app shell must be available offline.

- [AI suggestion contract and safety boundary](issues/05-ai-suggestion-contract-and-safety.md): On-demand requests send teacher-confirmed minimum context; complete validated responses add up to three pending questions or possibilities, while failures change nothing.

- [Pilot readiness protocol](issues/07-pilot-readiness-protocol.md): Five teachers perform the same unassisted task; consent-based notes and explicit completion criteria determine whether the 4-of-5 threshold is met.

## Not yet specified

None. The decision route is clear; implementation and pilot execution remain.

## Out of scope

- Complete daily class planning.
- NEM planes after Lectura de la realidad.
- Other preescolar grades.
- Accounts, authentication, collaboration, and server-side document storage.
- INEGI or other official-source integration in the MVP.
- Production AWS service selection.
- Behavioral analytics.
