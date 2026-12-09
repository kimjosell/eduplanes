import test from "node:test";
import assert from "node:assert/strict";
import {
  createRecord,
  loadRecord,
  saveRecord,
  reviewSuggestion,
  approveRecord,
} from "../record.ts";

test("a teacher can reopen and edit a saved Lectura de la realidad draft", () => {
  const data = new Map();
  const storage = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
  };
  const record = createRecord();
  record.answers.learning.text = "El grupo reconoce sus nombres.";
  record.answers.difficulties.text =
    "Escuché que varios confunden sonidos iniciales.";
  record.answers.resources.text = "Tenemos biblioteca de aula.";
  record.sections.interpretations.text = "Tal vez falta tiempo para practicar.";
  saveRecord(storage, record);

  const reopened = loadRecord(storage);
  assert.equal(
    reopened.answers.difficulties.text,
    record.answers.difficulties.text,
  );
  assert.equal(
    reopened.sections.interpretations.text,
    record.sections.interpretations.text,
  );
  assert.equal(reopened.phase, "Lectura de la realidad");
  assert.equal(reopened.grade, "3° de preescolar");
  reopened.sections.interpretations.text = "Necesito observar más.";
  saveRecord(storage, reopened);
  assert.equal(
    loadRecord(storage).sections.interpretations.text,
    "Necesito observar más.",
  );
});

test("a teacher can reopen a legacy draft with current text and evidence origins", () => {
  const data = new Map([
    [
      "eduplanes-record-v1",
      JSON.stringify({
        version: 1,
        phase: "Lectura de la realidad",
        grade: "3° de preescolar",
        answers: {
          learning: "El grupo reconoce sus nombres.",
          difficulties: "Confunden sonidos iniciales.",
          interests: "Participan en juegos de palabras.",
          families: "Las familias leen en casa.",
          community: "La comunidad tiene una biblioteca.",
          resources: "Tenemos biblioteca de aula.",
          barriers: "Falta tiempo para practicar.",
          strengths: "Hay colaboración docente.",
        },
        sections: {
          context: "El grupo necesita más oportunidades.",
          observations: "Observé interés por los cuentos.",
          interpretations: "Conviene observar la práctica.",
          resourcesAndBarriers: "La biblioteca está disponible.",
          challenges: "Ampliar la lectura compartida.",
          conclusions: "La lectura guiada es una posibilidad.",
        },
        suggestions: [],
        approval: "needs-approval",
      }),
    ],
  ]);
  const storage = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
  };

  const reopened = loadRecord(storage);

  assert.deepEqual(reopened.answers.learning, {
    text: "El grupo reconoce sus nombres.",
    origin: "teacher-observation",
  });
  assert.deepEqual(reopened.sections.interpretations, {
    text: "Conviene observar la práctica.",
    origin: "teacher-interpretation",
  });
});

test("a teacher can review every AI suggestion without changing its origin", () => {
  const record = createRecord();
  record.suggestions = [
    {
      id: "a",
      origin: "ai-suggestion",
      kind: "question",
      originalText: "¿Qué observaste?",
      text: "¿Qué observaste?",
      review: "pending",
    },
    {
      id: "b",
      origin: "ai-suggestion",
      kind: "possibility",
      originalText: "Probar juegos.",
      text: "Probar juegos.",
      review: "pending",
    },
    {
      id: "c",
      origin: "ai-suggestion",
      kind: "question",
      originalText: "¿Hay libros?",
      text: "¿Hay libros?",
      review: "pending",
    },
  ];
  reviewSuggestion(record, "a", "accepted");
  reviewSuggestion(record, "b", "edited", "Probar juegos de sonidos.");
  reviewSuggestion(record, "c", "rejected");
  assert.deepEqual(
    record.suggestions.map(({ origin, originalText, text, review }) => ({
      origin,
      originalText,
      text,
      review,
    })),
    [
      {
        origin: "ai-suggestion",
        originalText: "¿Qué observaste?",
        text: "¿Qué observaste?",
        review: "accepted",
      },
      {
        origin: "ai-suggestion",
        originalText: "Probar juegos.",
        text: "Probar juegos de sonidos.",
        review: "edited",
      },
      {
        origin: "ai-suggestion",
        originalText: "¿Hay libros?",
        text: "¿Hay libros?",
        review: "rejected",
      },
    ],
  );
});

test("incompatible saved data is rejected instead of becoming a blank record", () => {
  const saved = JSON.stringify({ version: 1, answers: {} });
  const data = new Map([["eduplanes-record-v1", saved]]);
  const storage = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
  };

  assert.throws(() => loadRecord(storage));
  assert.equal(data.get("eduplanes-record-v1"), saved);
});

test("whitespace-only required answers prevent teacher approval", () => {
  const record = createRecord();
  record.answers.learning.text = "   ";
  record.answers.difficulties.text = "Observé confusión de sonidos.";
  record.answers.resources.text = "Biblioteca de aula.";

  assert.throws(() => approveRecord(record));
  assert.equal(record.approval, "needs-approval");
});

test("approval requires required answers and no pending suggestions, and content edits invalidate it", () => {
  const record = createRecord();
  record.suggestions = [
    {
      id: "a",
      origin: "ai-suggestion",
      kind: "question",
      originalText: "¿Qué viste?",
      text: "¿Qué viste?",
      review: "pending",
    },
  ];
  assert.throws(() => approveRecord(record));
  record.answers.learning.text = "Reconocen sus nombres.";
  record.answers.difficulties.text = "Escuché confusión de sonidos.";
  record.answers.resources.text = "Biblioteca de aula.";
  assert.throws(() => approveRecord(record));
  reviewSuggestion(record, "a", "accepted");
  approveRecord(record);
  assert.equal(record.approval, "approved");
  reviewSuggestion(record, "a", "rejected");
  assert.equal(record.approval, "needs-approval");
});

test("teacher review and AI provenance survive reopening the local draft", () => {
  const data = new Map();
  const storage = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
  };
  const record = createRecord();
  record.suggestions = [
    {
      id: "a",
      origin: "ai-suggestion",
      kind: "possibility",
      originalText: "Usar libros.",
      text: "Usar libros.",
      review: "pending",
    },
  ];
  reviewSuggestion(record, "a", "edited", "Usar libros del aula.");
  saveRecord(storage, record);
  assert.deepEqual(loadRecord(storage).suggestions[0], {
    id: "a",
    origin: "ai-suggestion",
    kind: "possibility",
    originalText: "Usar libros.",
    text: "Usar libros del aula.",
    review: "edited",
  });
});
