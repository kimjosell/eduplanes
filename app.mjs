import { loadRecord, saveRecord } from './record.mjs';
import { exportBackup, importBackup, createDocx } from './export.mjs';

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
