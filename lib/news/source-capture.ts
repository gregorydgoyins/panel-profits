import { parse } from "node-html-parser";

export type SourceFetchStatus = "captured" | "blocked" | "failed" | "unavailable";

export type CapturedSource = {
  text: string | null;
  status: SourceFetchStatus;
  wordCount: number;
  fetchedAt: string;
  httpStatus?: number;
  reason?: string;
};

const MAX_SOURCE_CHARS = 80_000;

function normalizeText(value: string): string {
  return value
    .replace(/\u00a0/g, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\n[ \t]+/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function selectArticleText(html: string): string {
  const root = parse(html);
  for (const selector of [
    "article",
    '[itemprop="articleBody"]',
    ".article-body",
    ".article-content",
    ".entry-content",
    ".post-content",
    "main",
  ]) {
    const node = root.querySelector(selector);
    if (!node) continue;
    for (const noisy of node.querySelectorAll("script,style,noscript,nav,header,footer,aside,form,iframe")) noisy.remove();
    const text = normalizeText(node.textContent);
    if (text.split(/\s+/).length >= 80) return text;
  }
  for (const noisy of root.querySelectorAll("script,style,noscript,nav,header,footer,aside,form,iframe")) noisy.remove();
  return normalizeText(root.textContent);
}

export async function captureSource(url: string): Promise<CapturedSource> {
  const fetchedAt = new Date().toISOString();
  if (!/^https?:\/\//i.test(url)) {
    return { text: null, status: "unavailable", wordCount: 0, fetchedAt, reason: "Source URL is not an HTTP(S) page." };
  }

  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "PanelProfitsResearchBot/1.0 (+source attribution; contact site operator)",
        Accept: "text/html,application/xhtml+xml",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(12_000),
    });
    if (!response.ok) {
      const status: SourceFetchStatus = response.status === 401 || response.status === 403 || response.status === 429 ? "blocked" : "failed";
      return { text: null, status, wordCount: 0, fetchedAt, httpStatus: response.status, reason: `Publisher returned HTTP ${response.status}.` };
    }
    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("text/html") && !contentType.includes("application/xhtml+xml")) {
      return { text: null, status: "unavailable", wordCount: 0, fetchedAt, httpStatus: response.status, reason: "Publisher did not return an HTML article." };
    }
    const text = selectArticleText(await response.text()).slice(0, MAX_SOURCE_CHARS);
    const wordCount = text ? text.split(/\s+/).filter(Boolean).length : 0;
    if (wordCount < 80) {
      return { text: null, status: "unavailable", wordCount, fetchedAt, httpStatus: response.status, reason: "The page did not expose enough readable article text." };
    }
    return { text, status: "captured", wordCount, fetchedAt, httpStatus: response.status };
  } catch (error) {
    return {
      text: null,
      status: "failed",
      wordCount: 0,
      fetchedAt,
      reason: (error as Error).name === "TimeoutError" ? "Source request timed out." : "Source request failed.",
    };
  }
}
