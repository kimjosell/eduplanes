# Eduplanes

Eduplanes helps Mexican kindergarten teachers create and refine classroom planning documents aligned with the Nueva Escuela Mexicana.

## People and planning

**Teacher**:
The Mexican kindergarten professional who owns, reviews, and approves a planning document.
_Avoid_: Professor, user

**Lectura de la realidad**:
The first plane of the Programa Analítico, in which the teaching collective examines the educational center, community, and learning diagnosis to identify relevant situations and challenges.
_Avoid_: Daily lesson plan, AI diagnosis

**Programa Analítico**:
The school-level curricular document built through the NEM process of reading reality, contextualizing contents, and formulating the resulting plan.
_Avoid_: Lesson plan, weekly plan

**Diagnóstico socioeducativo**:
An evidence-informed description of the educational context and its relevant challenges, including learning conditions and community circumstances.
_Avoid_: Student diagnosis, AI diagnosis

**Planning document**:
The editable artifact a teacher creates, reviews, saves, and exports for classroom planning.
_Avoid_: Chat, answer

## AI and information boundaries

**AI suggestion**:
A possibility, question, or draft proposed by AI that the teacher must review and may accept, reject, or edit.
_Avoid_: Recommendation, decision

**Aggregate classroom context**:
Information about a group or learning situation that does not directly identify an individual student.
_Avoid_: Student profile, student record

**Teacher approval**:
The teacher's explicit confirmation that a proposed problem, context statement, or planning content is suitable for their classroom.
_Avoid_: Automatic validation, AI confirmation

**Guided intake**:
A structured set of questions through which the teacher supplies the classroom and community context used to create a planning document.
_Avoid_: Prompt, chatbot interview

**Evidence label**:
The classification attached to a statement to show whether it is a teacher observation, teacher interpretation, sourced external fact, or AI suggestion.
_Avoid_: Confidence score

## Delivery constraints

**Offline editing**:
The ability to work on an existing planning document and export it without an internet connection.
_Avoid_: Offline AI

**Local draft**:
An unsent planning document kept in the teacher's browser rather than in a server account.
_Avoid_: Cloud document, account draft

**Pilot**:
A small real-teacher trial used to test whether the workflow and AI suggestions are useful and feasible.
_Avoid_: Beta launch, model benchmark

**Lectura de la realidad record**:
The single-teacher, Spanish-language MVP artifact that organizes teacher observations, interpretations, evidence labels, and approved AI suggestions for the first plane of the Programa Analítico.
_Avoid_: Complete class plan, automatic diagnosis

**Official context source**:
A future external source, such as INEGI, whose imported facts must retain their source, date, geographic scope, and citation.
_Avoid_: Background data, uncited statistic

**Structured backup**:
An importable file containing the editable planning record and its evidence labels, separate from the readable document exported for sharing.
_Avoid_: Screenshot, PDF backup

**Safe AI response**:
An AI response that distinguishes suggestions from evidence, avoids unsupported diagnoses, and asks for observable context when the available information is insufficient.
_Avoid_: Confident answer, automatic diagnosis

**Floci**:
The local AWS-compatible emulator used for development and automated integration testing; it is not the production hosting environment.
_Avoid_: AWS hosting, cloud deployment
