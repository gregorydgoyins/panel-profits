/** Direct Gemini REST call. No third-party AI gateway or SDK; needs only GEMINI_API_KEY. */
export async function geminiText(opts: { prompt: string; maxOutputTokens?: number; signal?: AbortSignal; model?: string }): Promise<{ text: string }> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is not set");
  const model = opts.model || process.env.GEMINI_TEXT_MODEL || "gemini-2.5-flash";
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: opts.prompt }] }],
      generationConfig: { maxOutputTokens: opts.maxOutputTokens ?? 3500, temperature: 0.2 },
    }),
    signal: opts.signal,
  });
  if (!res.ok) throw new Error(`Gemini ${res.status}`);
  const data = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
  if (!text) throw new Error("Gemini returned no text");
  return { text };
}

export interface GroundedSource {
  title: string;
  url: string;
}

/**
 * Gemini REST call with live Google Search grounding (`google_search` tool).
 * Returns verified narrative text plus the exact grounding web citations returned by Google Search.
 */
export async function geminiGroundedSearch(opts: {
  prompt: string;
  maxOutputTokens?: number;
  signal?: AbortSignal;
  model?: string;
}): Promise<{ text: string; sources: GroundedSource[] }> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is not set");
  const model = opts.model || process.env.GEMINI_TEXT_MODEL || "gemini-2.5-flash";
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: opts.prompt }] }],
      tools: [{ google_search: {} }],
      generationConfig: { maxOutputTokens: opts.maxOutputTokens ?? 2400, temperature: 0.2 },
    }),
    signal: opts.signal,
  });
  if (!res.ok) throw new Error(`Gemini grounded search ${res.status}`);
  const data = (await res.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
      groundingMetadata?: {
        groundingChunks?: Array<{ web?: { uri?: string; title?: string } }>;
      };
    }>;
  };
  const candidate = data.candidates?.[0];
  const text = candidate?.content?.parts?.map((p) => p.text ?? "").join("").trim() ?? "";
  if (!text) throw new Error("Gemini grounded search returned no text");

  const seenUrls = new Set<string>();
  const sources: GroundedSource[] = [];
  for (const chunk of candidate?.groundingMetadata?.groundingChunks ?? []) {
    const uri = chunk?.web?.uri?.trim();
    if (!uri || seenUrls.has(uri)) continue;
    seenUrls.add(uri);
    sources.push({
      title: chunk?.web?.title?.trim() || uri,
      url: uri,
    });
  }
  return { text, sources };
}

