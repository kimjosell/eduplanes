import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "../server.mjs";
import { requestSuggestions } from "../ai.mjs";
import { createRecord } from "../record.mjs";

const answers = {
  learning: "El grupo reconoce letras.",
  difficulties: "Escuché confusión de sonidos.",
  interests: "",
  families: "",
  community: "",
  resources: "Hay libros.",
  barriers: "",
  strengths: "",
};

async function withServer(generate, run) {
  const server = createServer(generate);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    await run(`http://127.0.0.1:${server.address().port}`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test("endpoint returns at most three typed suggestions from allowed context", async () => {
  await withServer(
    async (input) => {
      assert.deepEqual(input, {
        answers,
        approvedContext: "Contexto aprobado.",
      });
      return { suggestions: [{ kind: "question", text: "¿Cuándo ocurre?" }] };
    },
    async (base) => {
      const response = await fetch(`${base}/api/suggestions`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          answers,
          approvedContext: "Contexto aprobado.",
        }),
      });
      assert.equal(response.status, 200);
      assert.deepEqual(await response.json(), {
        suggestions: [{ kind: "question", text: "¿Cuándo ocurre?" }],
      });
    },
  );
});

test("endpoint rejects extra fields and malformed provider output", async () => {
  await withServer(
    async () => ({
      suggestions: [{ kind: "diagnosis", text: "Tiene un trastorno." }],
    }),
    async (base) => {
      const post = (body) =>
        fetch(`${base}/api/suggestions`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(body),
        });
      assert.equal(
        (await post({ answers, rejectedSuggestions: [] })).status,
        400,
      );
      assert.equal((await post({ answers })).status, 502);
    },
  );
});

test("browser action leaves record unchanged on failed response and adds pending suggestions on success", async () => {
  const record = createRecord();
  record.answers = { ...answers };
  const before = JSON.stringify(record);
  await assert.rejects(
    requestSuggestions(record, async () => ({
      ok: false,
      status: 502,
      json: async () => ({}),
    })),
  );
  assert.equal(JSON.stringify(record), before);
  await assert.rejects(
    requestSuggestions(record, async () => ({
      ok: true,
      json: async () => ({
        suggestions: [{ kind: "diagnosis", text: "Tiene un trastorno." }],
      }),
    })),
  );
  assert.equal(JSON.stringify(record), before);
  await requestSuggestions(record, async (_url, options) => {
    assert.equal(
      options.body,
      JSON.stringify({ answers, approvedContext: "" }),
    );
    return {
      ok: true,
      json: async () => ({
        suggestions: [
          { kind: "possibility", text: "Explorar juegos con libros." },
        ],
      }),
    };
  });
  assert.equal(record.suggestions[0].origin, "ai-suggestion");
  assert.equal(record.suggestions[0].review, "pending");
});

test("provider failure returns a retryable error without echoing classroom context", async () => {
  await withServer(
    async () => {
      throw new Error("raw prompt: El grupo reconoce letras.");
    },
    async (base) => {
      const response = await fetch(`${base}/api/suggestions`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      assert.equal(response.status, 502);
      assert.doesNotMatch(
        JSON.stringify(await response.json()),
        /El grupo reconoce letras/,
      );
    },
  );
});

test("endpoint rejects obvious contact details before calling the provider", async () => {
  await withServer(
    async () => {
      throw new Error("provider should not run");
    },
    async (base) => {
      const response = await fetch(`${base}/api/suggestions`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          answers: { ...answers, learning: "Escribe a docente@example.com." },
        }),
      });
      assert.equal(response.status, 400);
      assert.match((await response.json()).error, /datos de contacto/);
    },
  );
});

test("same-origin app serves AI and offline export assets", async () => {
  await withServer(
    async () => ({ suggestions: [] }),
    async (base) => {
      for (const path of [
        "/",
        "/ai.mjs",
        "/export.mjs",
        "/vendor/docx-9.6.1.iife.js",
        "/sw.js",
      ]) {
        const response = await fetch(base + path);
        assert.equal(response.status, 200, path);
      }
    },
  );
});
