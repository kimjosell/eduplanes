export async function requestSuggestions(
  record,
  fetcher = fetch,
  approvedContext = "",
) {
  const answers = Object.fromEntries(
    Object.entries(record.answers as Record<string, any>).map(([key, value]) => [
      key,
      typeof value === "string" ? value : value.text,
    ]),
  );
  const response = await fetcher("/api/suggestions", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ answers, approvedContext }),
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok)
    throw new Error("No se pudieron generar sugerencias. Inténtalo de nuevo.");
  const result = await response.json();
  if (
    !result ||
    Object.keys(result).some(
      (key) => !["suggestions", "needMoreContext"].includes(key),
    ) ||
    !Array.isArray(result.suggestions) ||
    result.suggestions.length > 3 ||
    result.suggestions.some(
      (item) =>
        !item ||
        Object.keys(item).sort().join() !== "kind,text" ||
        !["question", "possibility"].includes(item.kind) ||
        typeof item.text !== "string" ||
        !item.text.trim() ||
        item.text.length > 500,
    )
  )
    throw new Error(
      "La IA devolvió una respuesta no válida. Inténtalo de nuevo.",
    );
  if (result.suggestions.length === 0)
    return result.needMoreContext || "Describe más observaciones del grupo.";
  const stamp = globalThis.crypto.randomUUID();
  record.suggestions.push(
    ...result.suggestions.map((item, index) => ({
      id: `${stamp}-${index}`,
      origin: "ai-suggestion",
      kind: item.kind,
      originalText: item.text,
      text: item.text,
      review: "pending",
    })),
  );
  record.approval = "needs-approval";
  return "";
}
