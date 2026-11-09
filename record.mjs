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
    approval: 'needs-approval'
  };
}

export function loadRecord(storage) {
  const saved = storage.getItem(KEY);
  if (!saved) return createRecord();
  const record = JSON.parse(saved);
  if (record.version !== 1 || !record.answers || !record.sections) throw new Error('Formato de borrador no compatible.');
  return record;
}

export function saveRecord(storage, record) {
  storage.setItem(KEY, JSON.stringify(record));
}
