import { createRecord, saveRecord } from './record.mjs';

export function exportBackup(record) {
  validate(record);
  return JSON.stringify(record, null, 2);
}

export function importBackup(json) {
  let record;
  try { record = JSON.parse(json); } catch { throw new Error('El respaldo no es un JSON válido.'); }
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
  if (!library) throw new Error('No está disponible el generador de documentos.');
  const { Document, Paragraph, HeadingLevel, Packer } = library;
  const sections = [
    ['Contexto del grupo y la escuela', 'context'],
    ['Observaciones de la docente', 'observations'],
    ['Interpretaciones de la docente', 'interpretations'],
    ['Recursos y barreras', 'resourcesAndBarriers'],
    ['Situaciones o desafíos relevantes', 'challenges'],
    ['Preguntas y posibilidades de IA', 'aiSuggestions'],
    ['Conclusiones aprobadas por la docente', 'conclusions']
  ];
  const children = [
    new Paragraph({ text: 'Lectura de la realidad', heading: HeadingLevel.TITLE }),
    new Paragraph({ text: `${record.grade} · ${record.approval === 'approved' ? 'Aprobado por la docente' : 'Borrador pendiente de aprobación'}` }),
    new Paragraph({ text: 'Respuestas de la docente', heading: HeadingLevel.HEADING_1 })
  ];
  const questions = {
    learning: 'Aprendizajes y avances observados', difficulties: 'Dificultades observadas', interests: 'Intereses y participación',
    families: 'Familias y comunidad', community: 'Situaciones de la comunidad', resources: 'Recursos de la escuela',
    barriers: 'Barreras', strengths: 'Fortalezas docentes'
  };
  for (const [key, title] of Object.entries(questions)) if (record.answers[key].trim()) {
    children.push(new Paragraph({ text: title, heading: HeadingLevel.HEADING_2 }), new Paragraph(record.answers[key]));
  }
  for (const [title, key] of sections) {
    children.push(new Paragraph({ text: title, heading: HeadingLevel.HEADING_1 }));
    const entries = Array.isArray(record.sections[key]) ? record.sections[key] : [record.sections[key]];
    for (const entry of entries) {
      if (typeof entry === 'string' && entry.trim()) children.push(new Paragraph(entry));
      else if (entry && typeof entry === 'object' && !['rejected', 'pending'].includes(entry.review ?? entry.status)) {
        const label = entry.origin === 'ai' ? 'Sugerencia de IA revisada por la docente' : entry.origin === 'teacher-observation' ? 'Observación de la docente' : 'Interpretación de la docente';
        children.push(new Paragraph(`${label}: ${entry.text ?? ''}`));
      }
    }
    if (key === 'aiSuggestions') for (const suggestion of record.suggestions ?? []) {
      if (['accepted', 'edited'].includes(suggestion.review)) children.push(new Paragraph(`Sugerencia de IA ${suggestion.kind === 'question' ? '· Pregunta' : '· Posibilidad'} · revisada por la docente: ${suggestion.text}`));
    }
  }
  const document = new Document({ sections: [{ children }] });
  return Packer.toBlob(document);
}

function validate(record) {
  const expected = createRecord();
  const valid = record && typeof record === 'object' && !Array.isArray(record)
    && record.version === expected.version && record.phase === expected.phase && record.grade === expected.grade
    && record.answers && typeof record.answers === 'object' && !Array.isArray(record.answers)
    && Object.keys(expected.answers).every(key => typeof record.answers[key] === 'string')
    && record.sections && typeof record.sections === 'object' && !Array.isArray(record.sections)
    && Object.keys(expected.sections).every(key => typeof record.sections[key] === 'string')
    && Array.isArray(record.suggestions)
    && record.suggestions.every(item => item && typeof item === 'object' && typeof item.id === 'string'
      && item.origin === 'ai-suggestion' && ['question', 'possibility'].includes(item.kind)
      && ['pending', 'accepted', 'edited', 'rejected'].includes(item.review)
      && typeof item.originalText === 'string' && typeof item.text === 'string')
    && ['needs-approval', 'approved'].includes(record.approval);
  if (!valid) throw new Error('Formato de respaldo no compatible.');
}
