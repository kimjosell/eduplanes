const KEY = 'eduplanes-record-v1';

export function createRecord() {
  return {
    version: 1,
    phase: 'Lectura de la realidad',
    grade: '3° de preescolar',
    answers: {
      learning: '', difficulties: '', interests: '', families: '', community: '',
      resources: '', barriers: '', strengths: ''
    },
    sections: {
      context: '', observations: '', interpretations: '', resourcesAndBarriers: '',
      challenges: '', aiSuggestions: '', conclusions: ''
    },
    suggestions: [],
    approval: 'needs-approval'
  };
}

export function loadRecord(storage) {
  const saved = storage.getItem(KEY);
  if (!saved) return createRecord();
  const record = JSON.parse(saved);
  if (record.version !== 1 || !record.answers || !record.sections) throw new Error('Formato de borrador no compatible.');
  record.suggestions ??= [];
  return record;
}

export function reviewSuggestion(record, id, review, text) {
  const suggestion = record.suggestions.find(item => item.id === id);
  if (!suggestion || !['accepted', 'edited', 'rejected'].includes(review)) throw new Error('Revisión no válida.');
  if (review === 'edited' && !text?.trim()) throw new Error('Escribe el texto revisado.');
  suggestion.review = review;
  suggestion.text = review === 'edited' ? text.trim() : suggestion.originalText;
  record.approval = 'needs-approval';
}

export function approveRecord(record) {
  if (!['learning', 'difficulties', 'resources'].every(key => record.answers[key]?.trim()) ||
      record.suggestions.some(item => item.review === 'pending')) throw new Error('Completa las respuestas obligatorias y revisa todas las sugerencias.');
  record.approval = 'approved';
}

export function saveRecord(storage, record) {
  storage.setItem(KEY, JSON.stringify(record));
}
