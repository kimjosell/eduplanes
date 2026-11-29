import test from "node:test";
import assert from "node:assert/strict";
import { createRecord, loadRecord, saveRecord } from "../record.mjs";
import {
  exportBackup,
  importBackup,
  restoreBackup,
  createDocx,
} from "../export.mjs";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

test("a teacher can restore an editable record with evidence and review history", () => {
  const original = createRecord();
  original.answers.learning.text = "El grupo reconoce sus nombres.";
  original.suggestions = [
    {
      id: "one",
      origin: "ai-suggestion",
      kind: "question",
      review: "edited",
      originalText: "¿Leen?",
      text: "¿Reconocen letras?",
    },
  ];
  const restored = importBackup(exportBackup(original));
  assert.deepEqual(restored, original);
});

test("an invalid backup cannot replace the current draft", () => {
  const current = createRecord();
  current.answers.learning.text = "Conservo mi trabajo.";
  const data = new Map();
  const storage = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
  };
  saveRecord(storage, current);
  assert.throws(
    () => restoreBackup('{"version":1,"answers":{}}', storage),
    /respaldo/i,
  );
  assert.equal(
    loadRecord(storage).answers.learning.text,
    "Conservo mi trabajo.",
  );
});

test("an approved backup must satisfy required answers and review all suggestions", () => {
  const record = createRecord();
  record.approval = "approved";
  assert.throws(() => importBackup(exportBackup(record)), /Formato/);
  record.answers.learning.text = "Hay avances.";
  record.answers.difficulties.text = "Escuché una dificultad.";
  record.answers.resources.text = "Hay materiales.";
  record.suggestions.push({
    id: "pending",
    origin: "ai-suggestion",
    kind: "question",
    review: "pending",
    originalText: "¿Cuándo?",
    text: "¿Cuándo?",
  });
  assert.throws(() => importBackup(exportBackup(record)), /Formato/);
});

test("a teacher can open a readable DOCX with labeled, reviewed content", async () => {
  const library = vm.runInNewContext(
    readFileSync(
      new URL("../vendor/docx-9.6.1.iife.js", import.meta.url),
      "utf8",
    ) + ";docx",
    { setTimeout, clearTimeout, Blob, TextEncoder, Uint8Array },
  );
  const record = createRecord();
  record.answers.learning.text = "El grupo reconoce sus nombres.";
  record.answers.difficulties.text = "Escuché confusión de sonidos.";
  record.answers.resources.text = "Hay libros.";
  record.sections.observations.text = "Vi a varios reconocer letras.";
  record.sections.interpretations.text = "Quizá ayuda el juego.";
  record.suggestions = [
    {
      id: "one",
      origin: "ai-suggestion",
      kind: "question",
      review: "edited",
      originalText: "¿Leen?",
      text: "¿Reconocen letras?",
    },
    {
      id: "two",
      origin: "ai-suggestion",
      kind: "possibility",
      review: "rejected",
      originalText: "Diagnóstico",
      text: "Diagnóstico",
    },
  ];
  record.approval = "approved";
  const bytes = await createDocx(record, library);
  const path = join(
    mkdtempSync(join(tmpdir(), "eduplanes-docx-")),
    "registro.docx",
  );
  writeFileSync(path, Buffer.from(await bytes.arrayBuffer()));
  const content = execFileSync("unzip", ["-p", path, "word/document.xml"], {
    encoding: "utf8",
  });
  assert.match(content, /El grupo reconoce sus nombres/);
  assert.match(content, /¿Reconocen letras/);
  assert.doesNotMatch(content, /Diagnóstico/);
  assert.match(content, /Observaciones de la docente/);
  assert.match(content, /Aprobado por la docente/);
});
