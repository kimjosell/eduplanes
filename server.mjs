import { createServer as httpServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import OpenAI from "openai";

const fields = [
  "learning",
  "difficulties",
  "interests",
  "families",
  "community",
  "resources",
  "barriers",
  "strengths",
];
const directIdentifier =
  /(?:[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}|(?:\+?52[\s.-]?)?(?:\d[\s.-]?){10,})/i;
const validItems = (items) =>
  Array.isArray(items) &&
  items.length <= 3 &&
  items.every(
    (item) =>
      item &&
      Object.keys(item).sort().join() === "kind,text" &&
      ["question", "possibility"].includes(item.kind) &&
      typeof item.text === "string" &&
      item.text.trim().length > 0 &&
      item.text.length <= 500,
  );

  export async function openaiSuggestions(input){
      const client = new OpenAI();

      const response = await client.responses.create({
        model: process.env.OPENAI_MODEL || "gpt-5-mini",
        reasoning: { effort: "low" },
        store: false,
        instructions: `
          Eres un asistente para docentes mexicanas de preescolar.

          Genera como máximo tres preguntas o posibilidades.
          Nunca generes diagnósticos ni evaluaciones individuales.
          No inventes hechos que no aparezcan en el contexto.
          Escribe en español y responde únicamente con JSON en este formato exacto:
          {"suggestions":[{"kind":"question" o "possibility","text":"texto"}]}.
          Si falta contexto, responde {"suggestions":[],"needMoreContext":"pregunta"}.
        `,
        input: JSON.stringify(input),
        max_output_tokens: 600,
      });

      return JSON.parse(response.output_text);
  }

export async function bedrockSuggestions(input) {
  const { BedrockRuntimeClient, ConverseCommand } =
    await import("@aws-sdk/client-bedrock-runtime");
  const modelId = process.env.BEDROCK_MODEL_ID;
  if (!modelId) throw new Error("BEDROCK_MODEL_ID missing");
  const local = process.env.FLOCI_ENDPOINT;
  if (local && !/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(local))
    throw new Error("Invalid local endpoint");
  const client = new BedrockRuntimeClient({
    region: process.env.AWS_REGION || "us-east-1",
    ...(local
      ? {
          endpoint: local,
          credentials: { accessKeyId: "test", secretAccessKey: "test" },
        }
      : {}),
  });
  try {
    const result = await client.send(
      new ConverseCommand({
        modelId,
        system: [
          {
            text: 'Responde solo JSON: {"suggestions":[{"kind":"question|possibility","text":"..."}]}. Máximo 3. Escribe en español. Propón preguntas o posibilidades, nunca diagnósticos ni evaluaciones individuales. Si falta evidencia observable, devuelve {"suggestions":[],"needMoreContext":"Describe qué viste o escuchaste en el grupo."}.',
          },
        ],
        messages: [
          { role: "user", content: [{ text: JSON.stringify(input) }] },
        ],
        inferenceConfig: { maxTokens: 600, temperature: 0.2 },
      }),
      { abortSignal: AbortSignal.timeout(12000) },
    );
    return JSON.parse(
      result.output.message.content.map((part) => part.text || "").join(""),
    );
  } finally {
    client.destroy();
  }
}

export function createServer(generate = openaiSuggestions) {
  return httpServer(async (req, res) => {
    const send = (status, data) => {
      res.writeHead(status, {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "no-store",
      });
      res.end(JSON.stringify(data));
    };
    if (req.method === "GET") {
      const files = {
        "/": ["index.html", "text/html"],
        "/index.html": ["index.html", "text/html"],
        "/app.js": ["app.js", "text/javascript"],
        "/vendor/docx-9.6.1.iife.js": [
          "vendor/docx-9.6.1.iife.js",
          "text/javascript",
        ],
        "/sw.js": ["sw.js", "text/javascript"],
      };
      const file = files[req.url];
      if (!file) return send(404, { error: "No disponible." });
      try {
        res.writeHead(200, { "content-type": `${file[1]}; charset=utf-8` });
        res.end(await readFile(new URL(file[0], import.meta.url)));
      } catch {
        send(500, { error: "No se pudo abrir la aplicación." });
      }
      return;
    }
    if (req.url !== "/api/suggestions" || req.method !== "POST")
      return send(404, { error: "No disponible." });
    try {
      if (req.headers["content-type"]?.split(";")[0] !== "application/json")
        return send(415, { error: "Se requiere JSON." });
      let body = "";
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 12000)
          return send(413, { error: "El contexto es demasiado largo." });
      }
      const input = JSON.parse(body);
      if (
        !input ||
        Object.keys(input).some(
          (key) => !["answers", "approvedContext"].includes(key),
        ) ||
        !input.answers ||
        Object.keys(input.answers).sort().join() !==
          [...fields].sort().join() ||
        !fields.every(
          (key) =>
            typeof input.answers[key] === "string" &&
            input.answers[key].length <= 1000,
        ) ||
        (input.approvedContext !== undefined &&
          (typeof input.approvedContext !== "string" ||
            input.approvedContext.length > 2000))
      )
        return send(400, { error: "Contexto no válido." });
      if (
        Object.values(input.answers).some((value) =>
          directIdentifier.test(value),
        ) ||
        (input.approvedContext && directIdentifier.test(input.approvedContext))
      )
        return send(400, {
          error:
            "El contexto parece incluir datos de contacto. Elimina nombres, teléfonos y correos antes de continuar.",
        });
      if (
        !input.answers.learning.trim() ||
        !input.answers.difficulties.trim() ||
        !input.answers.resources.trim()
      )
        return send(200, {
          suggestions: [],
          needMoreContext:
            "Completa los aprendizajes, las dificultades observadas y los recursos disponibles.",
        });
      const output = await generate(input);
      if (
        !output ||
        !validItems(output.suggestions) ||
        Object.keys(output).some(
          (key) => !["suggestions", "needMoreContext"].includes(key),
        ) ||
        (output.needMoreContext !== undefined &&
          (typeof output.needMoreContext !== "string" ||
            output.needMoreContext.length > 500)) ||
        (output.suggestions.length === 0 && !output.needMoreContext)
      )
        return send(502, {
          error: "La IA devolvió una respuesta no válida. Inténtalo de nuevo.",
        });
      send(200, output);
    } catch (error) {
      send(error instanceof SyntaxError ? 400 : 502, {
        error: "No se pudieron generar sugerencias. Inténtalo de nuevo.",
      });
    }
  });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1])
  createServer().listen(process.env.PORT || 8001, "127.0.0.1");
