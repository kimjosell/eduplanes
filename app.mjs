import {
  loadRecord,
  saveRecord,
  createRecord,
  reviewSuggestion,
  approveRecord,
} from "./record.mjs";
import { requestSuggestions } from "./ai.mjs";
import { exportBackup, restoreBackup, createDocx } from "./export.mjs";

const form = document.querySelector("#record");
const status = document.querySelector("#status");
const restoreInput = document.querySelector("#restore");
let record;
let refresh = () => {};

function textOf(value) {
  return typeof value === "string" ? value : (value?.text ?? "");
}
function fillForm() {
  for (const [key, value] of Object.entries(record.answers))
    if (form.elements[key]) form.elements[key].value = textOf(value);
  for (const [key, value] of Object.entries(record.sections))
    if (form.elements[key]) form.elements[key].value = textOf(value);
}
function setEditing(enabled) {
  form.querySelectorAll("textarea, button").forEach((element) => {
    element.disabled = !enabled;
  });
}
function persist() {
  try {
    saveRecord(localStorage, record);
    status.textContent = "Borrador guardado en este navegador.";
  } catch {
    status.textContent =
      "No se pudo guardar. Copia tu texto antes de cerrar esta página.";
  }
}
function showApproval() {
  document.querySelector("#approval").textContent =
    record.approval === "approved"
      ? "Registro aprobado por la docente."
      : "Registro pendiente de aprobación de la docente.";
}
function renderSuggestions() {
  const list = document.querySelector("#suggestions");
  list.replaceChildren();
  for (const suggestion of record.suggestions) {
    const article = document.createElement("article");
    article.className = "suggestion";
    const label = document.createElement("p");
    label.textContent = `Sugerencia de IA · ${suggestion.kind === "question" ? "Pregunta" : "Posibilidad"} · ${{ pending: "Pendiente", accepted: "Aceptada", edited: "Editada por la docente", rejected: "Rechazada" }[suggestion.review]}`;
    const original = document.createElement("p");
    original.textContent = `Texto original de IA: ${suggestion.originalText}`;
    article.append(label, original);
    const editLabel = document.createElement("label");
    const edit = document.createElement("textarea");
    edit.id = `edit-${suggestion.id}`;
    edit.value = suggestion.text;
    editLabel.htmlFor = edit.id;
    editLabel.textContent = "Revisar texto de IA";
    article.append(editLabel, edit);
    for (const [action, caption] of [
      ["accepted", "Aceptar"],
      ["edited", "Guardar edición"],
      ["rejected", "Rechazar"],
    ]) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = caption;
      button.addEventListener("click", () => {
        try {
          reviewSuggestion(record, suggestion.id, action, edit.value);
          persist();
          renderSuggestions();
          showApproval();
        } catch (error) {
          status.textContent = error.message;
          edit.focus();
        }
      });
      article.append(button);
    }
    list.append(article);
  }
}
function saveForm() {
  for (const key of Object.keys(record.answers))
    record.answers[key].text = form.elements[key].value;
  for (const key of Object.keys(record.sections))
    if (form.elements[key])
      record.sections[key].text = form.elements[key].value;
  record.approval = "needs-approval";
  persist();
  showApproval();
}
function initialize(nextRecord) {
  record = nextRecord;
  setEditing(true);
  fillForm();
  refresh = () => {
    renderSuggestions();
    showApproval();
  };
  refresh();
}

try {
  initialize(loadRecord(localStorage));
} catch {
  status.textContent =
    "No se pudo abrir el borrador guardado. Restaura una copia de respaldo para continuar.";
  setEditing(false);
}

form.addEventListener("input", (event) => {
  if (record && !event.target.closest("#suggestions")) saveForm();
});
form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (record) saveForm();
});
document.querySelector("#samples").addEventListener("click", async (event) => {
  if (!record) return;
  const approvedContext =
    record.approval === "approved" ? textOf(record.sections.context) : "";
  const context = {
    answers: Object.fromEntries(
      Object.entries(record.answers).map(([key, value]) => [
        key,
        textOf(value),
      ]),
    ),
    approvedContext,
  };
  if (
    !window.confirm(
      `Esto se enviará a la IA:\n${JSON.stringify(context)}\n\nConfirma que no contiene nombres ni datos que identifiquen a una niña o niño.`,
    )
  )
    return;
  event.currentTarget.disabled = true;
  status.textContent = "Generando sugerencias…";
  try {
    const message = await requestSuggestions(record, fetch, approvedContext);
    if (message) status.textContent = message;
    else {
      persist();
      refresh();
    }
  } catch {
    status.textContent =
      "No se pudieron generar sugerencias. Inténtalo de nuevo.";
  } finally {
    event.currentTarget.disabled = false;
  }
});
document.querySelector("#approve").addEventListener("click", () => {
  if (!record) return;
  saveForm();
  try {
    approveRecord(record);
    persist();
    showApproval();
  } catch (error) {
    status.textContent = error.message;
  }
});
document.querySelector("#backup").addEventListener("click", () => {
  if (!record) return;
  try {
    download(
      new Blob([exportBackup(record)], { type: "application/json" }),
      "eduplanes-record-v1.json",
    );
  } catch {
    status.textContent = "No se pudo descargar el respaldo.";
  }
});
restoreInput.addEventListener("change", async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    initialize(restoreBackup(await file.text(), localStorage));
    status.textContent = "Respaldo restaurado.";
  } catch (error) {
    status.textContent = `No se restauró el respaldo: ${error.message}`;
  }
  event.target.value = "";
});
document.querySelector("#docx").addEventListener("click", async () => {
  if (!record) return;
  try {
    download(await createDocx(record), "lectura-de-la-realidad.docx");
  } catch {
    status.textContent = "No se pudo crear el documento.";
  }
});
function download(blob, name) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
if ("serviceWorker" in navigator)
  navigator.serviceWorker.register("./sw.js").catch(() => {});
