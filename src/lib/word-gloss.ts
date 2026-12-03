import { WordMeaning } from "@/types/chant";

/**
 * Matches a word token from a chant line to its 1-to-1 meaning entry
 * without using arrows or clutter. Works for both Thai phonetic & Pali script.
 */
export function findWordMeaning(
  token: string,
  wordMeanings?: WordMeaning[],
  tokenIndex?: number
): string | null {
  if (!wordMeanings || wordMeanings.length === 0) return null;

  // Positional 1-to-1 match if lengths align
  if (
    typeof tokenIndex === "number" &&
    wordMeanings[tokenIndex] &&
    isSimilarWord(token, wordMeanings[tokenIndex].word)
  ) {
    return wordMeanings[tokenIndex].meaning;
  }

  const cleanToken = normalizeWord(token);
  if (!cleanToken) return null;

  for (const wm of wordMeanings) {
    const parts = wm.word.split(/[\s/]+/);
    for (const p of parts) {
      const cleanP = normalizeWord(p);
      if (!cleanP) continue;
      if (cleanToken === cleanP) return wm.meaning;
      if (
        cleanToken.length >= 2 &&
        cleanP.length >= 2 &&
        (cleanToken.startsWith(cleanP) || cleanP.startsWith(cleanToken))
      ) {
        return wm.meaning;
      }
    }
  }

  return null;
}

function normalizeWord(w: string): string {
  return w
    .replace(/[ฯ.\s]/g, "")
    .replace(/[\u0E3A\u0E4D\u0E30]/g, "");
}

function isSimilarWord(a: string, b: string): boolean {
  const na = normalizeWord(a);
  const nb = normalizeWord(b);
  if (!na || !nb) return false;
  return na === nb || na.startsWith(nb) || nb.startsWith(na);
}
