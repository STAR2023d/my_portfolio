import { chatbotKnowledgeBase } from "../data/chatbotKB";

// Catch-all intents, used only when no specific intent matches.
const FALLBACK_INTENTS = ["faq", "default"];

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Whole word or phrase, with an optional plural "s".
const hasPhrase = (text: string, phrase: string) =>
  new RegExp(`\\b${escapeRegExp(phrase)}s?\\b`).test(text);

// Longer keywords also match as stems ("develop" → "developer"). Short ones
// such as "ai" and "rag" must be whole words.
const hasKeyword = (text: string, keyword: string) =>
  keyword.length < 4
    ? hasPhrase(text, keyword)
    : new RegExp(`\\b${escapeRegExp(keyword)}`).test(text);

/** Returns the name of the highest-scoring intent; ties go to the first listed. */
export function matchIntent(message: string): string {
  const text = message.toLowerCase();
  const { intents } = chatbotKnowledgeBase;

  let best = "";
  let bestScore = 0;
  for (const [name, { patterns, keywords }] of Object.entries(intents)) {
    if (FALLBACK_INTENTS.includes(name)) continue;
    const score =
      patterns.filter((p) => hasPhrase(text, p)).length * 10 +
      keywords.filter((k) => hasKeyword(text, k)).length * 5;
    if (score > bestScore) {
      best = name;
      bestScore = score;
    }
  }
  if (best) return best;

  return intents.faq.patterns.some((p) => hasPhrase(text, p)) ? "faq" : "default";
}
