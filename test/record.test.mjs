import test from 'node:test';
import assert from 'node:assert/strict';
import { createRecord, loadRecord, saveRecord } from '../record.mjs';

test('a teacher can reopen and edit a saved Lectura de la realidad draft', () => {
  const data = new Map();
  const storage = { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
  const record = createRecord();
  record.answers.learning = 'El grupo reconoce sus nombres.';
  record.answers.difficulties = 'Escuché que varios confunden sonidos iniciales.';
  record.answers.resources = 'Tenemos biblioteca de aula.';
  record.sections.interpretations = 'Tal vez falta tiempo para practicar.';
  saveRecord(storage, record);

  const reopened = loadRecord(storage);
  assert.equal(reopened.answers.difficulties, record.answers.difficulties);
  assert.equal(reopened.sections.interpretations, record.sections.interpretations);
  assert.equal(reopened.phase, 'Lectura de la realidad');
  assert.equal(reopened.grade, '3° de preescolar');
  reopened.sections.interpretations = 'Necesito observar más.';
  saveRecord(storage, reopened);
  assert.equal(loadRecord(storage).sections.interpretations, 'Necesito observar más.');
});
