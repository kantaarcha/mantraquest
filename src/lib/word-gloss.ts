import { WordMeaning } from "@/types/chant";

/**
 * Matches a word token from a chant line to its 1-to-1 meaning entry
 * without using arrows or clutter. Works for both Thai phonetic & Pali script.
 */
export function findWordMeaning(
  token: string,
  wordMeanings?: WordMeaning[],
  tokenIndex?: number,
  totalTokens?: number
): string | null {
  if (!wordMeanings || wordMeanings.length === 0) return null;

  const cleanToken = token.replace(/[ฯ.\s]/g, "");
  if (!cleanToken) return null;

  // 1. Exact or substring match against wordMeanings
  for (const wm of wordMeanings) {
    const parts = wm.word.split(/[\s/]+/);
    for (const p of parts) {
      const cleanP = p.replace(/[ฯ.\s]/g, "");
      if (!cleanP) continue;
      if (cleanToken === cleanP) return wm.meaning;
      // Handle Pali pinthu / niggahita stripping for cross-script matching
      const strippedToken = cleanToken.replace(/[\u0E3A\u0E4D\u0E30]/g, "");
      const strippedP = cleanP.replace(/[\u0E3A\u0E4D\u0E30]/g, "");
      if (
        strippedToken.length >= 2 &&
        strippedP.length >= 2 &&
        (strippedToken === strippedP ||
          strippedToken.startsWith(strippedP) ||
          strippedP.startsWith(strippedToken))
      ) {
        return wm.meaning;
      }
    }
  }

  // 2. If single consolidated meaning covers whole line (like 7-syllable Yant Krophet)
  if (wordMeanings.length === 1 && tokenIndex === 0 && totalTokens && totalTokens > 1) {
    return wordMeanings[0].meaning;
  }

  return null;
}
