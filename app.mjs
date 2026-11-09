import { loadRecord, saveRecord } from './record.mjs';

const form = document.querySelector('#record');
const status = document.querySelector('#status');
let record;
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
  const save = () => {
    for (const key of Object.keys(record.answers)) record.answers[key] = form.elements[key].value;
    for (const key of Object.keys(record.sections)) if (form.elements[key]) record.sections[key] = form.elements[key].value;
    record.approval = 'needs-approval';
    try { saveRecord(localStorage, record); status.textContent = 'Borrador guardado en este navegador.'; }
    catch { status.textContent = 'No se pudo guardar. Copia tu texto antes de cerrar esta página.'; }
  };
  form.addEventListener('input', save);
  form.addEventListener('submit', event => { event.preventDefault(); save(); });
}

if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
