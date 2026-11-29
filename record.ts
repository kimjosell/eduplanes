const KEY = "eduplanes-record-v1";

export const intake = {
  learning: ["Aprendizajes y avances observados", "teacher-observation"],
  difficulties: ["Dificultades observadas", "teacher-observation"],
  interests: ["Intereses y participación", "teacher-observation"],
  families: ["Familias y comunidad", "teacher-interpretation"],
  community: ["Situaciones de la comunidad", "teacher-observation"],
  resources: ["Recursos de la escuela", "teacher-observation"],
  barriers: ["Barreras", "teacher-interpretation"],
  strengths: ["Fortalezas docentes", "teacher-interpretation"],
};

export const sectionOrigins = {
  context: "teacher-interpretation",
  observations: "teacher-observation",
  interpretations: "teacher-interpretation",
  resourcesAndBarriers: "teacher-interpretation",
  challenges: "teacher-interpretation",
  conclusions: "teacher-interpretation",
};

export const requiredAnswers = ["learning", "difficulties", "resources"];

export function createRecord() {
  return {
    version: 1,
    phase: "Lectura de la realidad",
    grade: "3° de preescolar",
    answers: Object.fromEntries(
      Object.entries(intake).map(([key, [, origin]]) => [
        key,
        { origin, text: "" },
      ]),
    ),
    sections: Object.fromEntries(
      Object.entries(sectionOrigins).map(([key, origin]) => [
        key,
        { origin, text: "" },
      ]),
    ),
    suggestions: [],
    approval: "needs-approval",
  };
}

function migrateRecord(record) {
  if (
    Object.values(record.answers ?? {}).every(
      (value) => typeof value === "string",
    )
  ) {
    record.answers = Object.fromEntries(
      Object.entries(intake).map(([key, [, origin]]) => [
        key,
        { origin, text: record.answers[key] ?? "" },
      ]),
    );
  }
  if (
    Object.values(record.sections ?? {}).some(
      (value) => typeof value === "string",
    )
  ) {
    record.sections = Object.fromEntries(
      Object.entries(sectionOrigins).map(([key, origin]) => [
        key,
        { origin, text: record.sections[key] ?? "" },
      ]),
    );
  }
  record.suggestions ??= [];
  delete record.sections.aiSuggestions;
  return record;
}

export function loadRecord(storage) {
  const saved = storage.getItem(KEY);
  if (!saved) return createRecord();
  const record = migrateRecord(JSON.parse(saved));
  const answerKeys = Object.keys(intake).sort().join();
  const sectionKeys = Object.keys(sectionOrigins).sort().join();
  if (
    !record.version ||
    !record.answers ||
    !record.sections ||
    Object.keys(record.answers).sort().join() !== answerKeys ||
    Object.keys(record.sections).sort().join() !== sectionKeys ||
    !Object.values(record.answers as Record<string, any>).every(
      (value) => value && typeof value.text === "string",
    ) ||
    !Object.values(record.sections as Record<string, any>).every(
      (value) => value && typeof value.text === "string",
    ) ||
    !Array.isArray(record.suggestions)
  )
    throw new Error("Formato de borrador no compatible.");
  return record;
}

export function reviewSuggestion(record, id, review, text) {
  const suggestion = record.suggestions.find((item) => item.id === id);
  if (!suggestion || !["accepted", "edited", "rejected"].includes(review))
    throw new Error("Revisión no válida.");
  if (review === "edited" && !text?.trim())
    throw new Error("Escribe el texto revisado.");
  suggestion.review = review;
  suggestion.text = review === "edited" ? text.trim() : suggestion.originalText;
  record.approval = "needs-approval";
}

export function approveRecord(record) {
  if (
    !requiredAnswers.every((key) => record.answers[key]?.text.trim()) ||
    record.suggestions.some((item) => item.review === "pending")
  )
    throw new Error(
      "Completa las respuestas obligatorias y revisa todas las sugerencias.",
    );
  record.approval = "approved";
}

export function saveRecord(storage, record) {
  storage.setItem(KEY, JSON.stringify(record));
}
