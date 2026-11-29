import {
  createRecord,
  saveRecord,
  intake,
  sectionOrigins,
  requiredAnswers,
} from "./record.mjs";

export function exportBackup(record) {
  validate(record);
  return JSON.stringify(record, null, 2);
}

export function importBackup(json) {
  let record;
  try {
    record = JSON.parse(json);
  } catch {
    throw new Error("El respaldo no es un JSON válido.");
  }
  validate(record);
  return record;
}

export function restoreBackup(json, storage) {
  const record = importBackup(json);
  saveRecord(storage, record);
  return record;
}

export async function createDocx(record, library = globalThis.docx) {
  validate(record);
  if (!library)
    throw new Error("No está disponible el generador de documentos.");
  const { Document, Paragraph, HeadingLevel, Packer } = library;
  const sections = [
    ["Contexto del grupo y la escuela", "context"],
    ["Observaciones de la docente", "observations"],
    ["Interpretaciones de la docente", "interpretations"],
    ["Recursos y barreras", "resourcesAndBarriers"],
    ["Situaciones o desafíos relevantes", "challenges"],
    ["Conclusiones aprobadas por la docente", "conclusions"],
  ];
  const children = [
    new Paragraph({
      text: "Lectura de la realidad",
      heading: HeadingLevel.TITLE,
    }),
    new Paragraph({
      text: `${record.grade} · ${record.approval === "approved" ? "Aprobado por la docente" : "Borrador pendiente de aprobación"}`,
    }),
    new Paragraph({
      text: "Respuestas de la docente",
      heading: HeadingLevel.HEADING_1,
    }),
  ];
  const label = (origin) =>
    origin === "teacher-observation"
      ? "Observación de la docente"
      : "Interpretación de la docente";
  for (const [key, [title]] of Object.entries(intake))
    if (record.answers[key].text.trim()) {
      children.push(
        new Paragraph({ text: title, heading: HeadingLevel.HEADING_2 }),
        new Paragraph(
          `${label(record.answers[key].origin)}: ${record.answers[key].text}`,
        ),
      );
    }
  for (const [title, key] of sections) {
    children.push(
      new Paragraph({ text: title, heading: HeadingLevel.HEADING_1 }),
    );
    const entry = record.sections[key];
    if (entry.text.trim())
      children.push(new Paragraph(`${label(entry.origin)}: ${entry.text}`));
  }
  children.push(
    new Paragraph({
      text: "Preguntas y posibilidades de IA",
      heading: HeadingLevel.HEADING_1,
    }),
  );
  for (const suggestion of record.suggestions)
    if (["accepted", "edited"].includes(suggestion.review))
      children.push(
        new Paragraph(
          `Sugerencia de IA ${suggestion.kind === "question" ? "· Pregunta" : "· Posibilidad"} · revisada por la docente: ${suggestion.text}`,
        ),
      );
  const document = new Document({ sections: [{ children }] });
  return Packer.toBlob(document);
}

function validate(record) {
  const expected = createRecord();
  const valid =
    record &&
    typeof record === "object" &&
    !Array.isArray(record) &&
    record.version === expected.version &&
    record.phase === expected.phase &&
    record.grade === expected.grade &&
    record.answers &&
    typeof record.answers === "object" &&
    !Array.isArray(record.answers) &&
    Object.keys(record.answers).sort().join() ===
      Object.keys(intake).sort().join() &&
    Object.entries(intake).every(
      ([key, [, origin]]) =>
        record.answers[key]?.origin === origin &&
        typeof record.answers[key].text === "string" &&
        Object.keys(record.answers[key]).sort().join() === "origin,text",
    ) &&
    record.sections &&
    typeof record.sections === "object" &&
    !Array.isArray(record.sections) &&
    Object.keys(record.sections).sort().join() ===
      Object.keys(sectionOrigins).sort().join() &&
    Object.entries(sectionOrigins).every(
      ([key, origin]) =>
        record.sections[key]?.origin === origin &&
        typeof record.sections[key].text === "string" &&
        Object.keys(record.sections[key]).sort().join() === "origin,text",
    ) &&
    Array.isArray(record.suggestions) &&
    record.suggestions.every(
      (item) =>
        item &&
        typeof item === "object" &&
        typeof item.id === "string" &&
        item.origin === "ai-suggestion" &&
        ["question", "possibility"].includes(item.kind) &&
        ["pending", "accepted", "edited", "rejected"].includes(item.review) &&
        typeof item.originalText === "string" &&
        item.originalText.trim() &&
        typeof item.text === "string" &&
        item.text.trim() &&
        ((item.review !== "accepted" &&
          item.review !== "pending" &&
          item.review !== "rejected") ||
          item.text === item.originalText),
    ) &&
    ["needs-approval", "approved"].includes(record.approval) &&
    (record.approval !== "approved" ||
      (requiredAnswers.every((key) => record.answers[key].text.trim()) &&
        record.suggestions.every((item) => item.review !== "pending")));
  if (!valid) throw new Error("Formato de respaldo no compatible.");
}
