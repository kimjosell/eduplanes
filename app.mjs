import { loadRecord, saveRecord, reviewSuggestion, approveRecord } from './record.mjs';
import { exportBackup, importBackup, createDocx } from './export.mjs';

const form = document.querySelector('#record');
const status = document.querySelector('#status');
let record;
let refresh = () => {};
try {
  record = loadRecord(localStorage);
} catch {
  status.textContent = 'No se pudo abrir el borrador guardado. No se modificó ni se borró.';
  form.querySelectorAll('textarea, button').forEach(element => element.disabled = true);
}

if (record) {
  for (const [key, value] of Object.entries(record.answers)) form.elements[key].value = value;
  for (const [key, value] of Object.entries(record.sections)) {
    if (form.elements[key]) form.elements[key].value = value;
  }
  const persist = () => {
    try { saveRecord(localStorage, record); status.textContent = 'Borrador guardado en este navegador.'; }
    catch { status.textContent = 'No se pudo guardar. Copia tu texto antes de cerrar esta página.'; }
  };
  const approval = document.querySelector('#approval');
  const showApproval = () => { approval.textContent = record.approval === 'approved' ? 'Registro aprobado por la docente.' : 'Registro pendiente de aprobación de la docente.'; };
  const renderSuggestions = () => {
    const list = document.querySelector('#suggestions');
    list.replaceChildren();
    for (const suggestion of record.suggestions) {
      const article = document.createElement('article');
      article.className = 'suggestion';
      const label = document.createElement('p');
      label.textContent = `Sugerencia de IA · ${suggestion.kind === 'question' ? 'Pregunta' : 'Posibilidad'} · ${({ pending: 'Pendiente', accepted: 'Aceptada', edited: 'Editada por la docente', rejected: 'Rechazada' })[suggestion.review]}`;
      const original = document.createElement('p');
      original.textContent = `Texto original de IA: ${suggestion.originalText}`;
      article.append(label, original);
      if (suggestion.review === 'edited') {
        const current = document.createElement('p');
        current.textContent = `Texto revisado: ${suggestion.text}`;
        article.append(current);
      }
      const editLabel = document.createElement('label');
      const edit = document.createElement('textarea');
      edit.id = `edit-${suggestion.id}`;
      edit.value = suggestion.text;
      editLabel.htmlFor = edit.id;
      editLabel.textContent = 'Revisar texto de IA';
      article.append(editLabel, edit);
      for (const [action, caption] of [['accepted', 'Aceptar'], ['edited', 'Guardar edición'], ['rejected', 'Rechazar']]) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = caption;
        button.addEventListener('click', () => {
          try { reviewSuggestion(record, suggestion.id, action, edit.value); persist(); renderSuggestions(); showApproval(); }
          catch (error) { status.textContent = error.message; edit.focus(); }
        });
        article.append(button);
      }
      list.append(article);
    }
  };
  const save = () => {
    for (const key of Object.keys(record.answers)) record.answers[key] = form.elements[key].value;
    for (const key of Object.keys(record.sections)) if (form.elements[key]) record.sections[key] = form.elements[key].value;
    record.approval = 'needs-approval';
    persist(); showApproval();
  };
  form.addEventListener('input', event => { if (!event.target.closest('#suggestions')) save(); });
  form.addEventListener('submit', event => { event.preventDefault(); save(); });
  document.querySelector('#samples').addEventListener('click', () => {
    if (record.suggestions.length) return;
    record.suggestions = [
      { id: 'sample-1', origin: 'ai-suggestion', kind: 'question', originalText: '¿En qué momentos aparecen las dificultades observadas?', text: '¿En qué momentos aparecen las dificultades observadas?', review: 'pending' },
      { id: 'sample-2', origin: 'ai-suggestion', kind: 'possibility', originalText: 'Podría explorarse una actividad con los materiales disponibles.', text: 'Podría explorarse una actividad con los materiales disponibles.', review: 'pending' },
      { id: 'sample-3', origin: 'ai-suggestion', kind: 'question', originalText: '¿Qué apoyos del grupo podrían ayudar?', text: '¿Qué apoyos del grupo podrían ayudar?', review: 'pending' }
    ];
    record.approval = 'needs-approval'; persist(); renderSuggestions(); showApproval();
  });
  document.querySelector('#approve').addEventListener('click', () => {
    save();
    try { approveRecord(record); persist(); showApproval(); }
    catch (error) { status.textContent = error.message; }
  });
  refresh = () => { renderSuggestions(); showApproval(); };
  refresh();
}

function download(blob, name) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

document.querySelector('#backup').addEventListener('click', () => {
  if (!record) return;
  try { download(new Blob([exportBackup(record)], { type: 'application/json' }), 'eduplanes-record-v1.json'); }
  catch { status.textContent = 'No se pudo descargar el respaldo.'; }
});

document.querySelector('#restore').addEventListener('change', async event => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    const restored = importBackup(await file.text());
    saveRecord(localStorage, restored);
    record = restored;
    for (const [key, value] of Object.entries(record.answers)) form.elements[key].value = value;
    for (const [key, value] of Object.entries(record.sections)) if (form.elements[key]) form.elements[key].value = value;
    refresh();
    status.textContent = 'Respaldo restaurado.';
  } catch (error) { status.textContent = `No se restauró el respaldo: ${error.message}`; }
  event.target.value = '';
});

document.querySelector('#docx').addEventListener('click', async () => {
  if (!record) return;
  try { download(await createDocx(record), 'lectura-de-la-realidad.docx'); }
  catch { status.textContent = 'No se pudo crear el documento.'; }
});

if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
