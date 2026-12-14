/** Embedding-only hits. Short queries often score ~0.6–0.75 against unrelated notes. */
const MIN_COSINE = 0.82;
const MIN_COSINE_WITH_WORDS = 0.32;
const TOKEN_WEIGHT = 0.28;
const PHRASE_WEIGHT = 0.42;
const CLOSE_GAP = 0.08;

const GREEN_FLOOR = 0.82;
const GREEN_OF_TOP = 0.94;

const STOP_WORDS = new Set([
  "the",
  "and",
  "for",
  "are",
  "but",
  "not",
  "you",
  "all",
  "any",
  "can",
  "her",
  "was",
  "one",
  "our",
  "out",
  "has",
  "had",
  "have",
  "this",
  "that",
  "with",
  "from",
  "what",
  "when",
  "where",
  "which",
  "who",
  "how",
  "about",
  "into",
  "your",
  "their",
]);

const escapeRegExp = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export type AskAiMatchLevel = "high" | "medium" | "far";

export const retrieveQueryTokens = (query: string) =>
  query
    .toLowerCase()
    .split(/[^a-z0-9]+/i)
    .filter((token) => token.length >= 3 && !STOP_WORDS.has(token));

export const lexicalOverlap = (haystack: string, tokens: string[]) => {
  if (tokens.length === 0) return 0;
  const hay = haystack.toLowerCase();
  let hits = 0;
  for (const token of tokens) {
    const pattern = new RegExp(
      `(?:^|[^a-z0-9])${escapeRegExp(token)}(?:[^a-z0-9]|$)`,
      "i"
    );
    if (pattern.test(hay)) hits += 1;
  }
  return hits / tokens.length;
};

export const phraseMatch = (haystack: string, query: string) => {
  const needle = query.trim().toLowerCase();
  if (needle.length < 2) return 0;
  return haystack.toLowerCase().includes(needle) ? 1 : 0;
};

export const matchPercentFromScore = (score: number) =>
  Math.max(0, Math.min(99, Math.round(score * 100)));

export const classifyRetrieveMatch = (
  score: number,
  topScore: number
): AskAiMatchLevel | null => {
  if (
    score >= Math.max(GREEN_FLOOR, topScore * GREEN_OF_TOP) ||
    score >= topScore - CLOSE_GAP
  ) {
    return "high";
  }
  return null;
};

export type RankedRetrieveMatch<T> = T & {
  cosine: number;
  lexical: number;
  phrase: number;
  score: number;
  matchLevel: AskAiMatchLevel;
  matchPercent: number;
};

const hasExactWords = (lexical: number, phrase: number) =>
  phrase >= 1 || lexical >= 1;

const isEligible = (cosine: number, lexical: number, phrase: number) => {
  if (hasExactWords(lexical, phrase)) return true;
  if (lexical > 0 && cosine >= MIN_COSINE_WITH_WORDS) return true;
  if (lexical === 0 && phrase === 0 && cosine < MIN_COSINE) return false;
  return cosine >= MIN_COSINE;
};

export const rankRetrieveMatches = <T>(
  items: Array<T & { cosine: number; haystack: string; searchHit?: boolean }>,
  query: string,
  limit: number
): RankedRetrieveMatch<T>[] => {
  const tokens = retrieveQueryTokens(query);
  const ranked = items
    .map((item) => {
      const lexical = lexicalOverlap(item.haystack, tokens);
      const phrase = item.searchHit ? 1 : phraseMatch(item.haystack, query);
      return {
        ...item,
        lexical,
        phrase,
        score: item.cosine + TOKEN_WEIGHT * lexical + PHRASE_WEIGHT * phrase,
      };
    })
    .filter((item) => isEligible(item.cosine, item.lexical, item.phrase))
    .sort((left, right) => right.score - left.score);

  if (ranked.length === 0) return [];

  const topScore = ranked[0]?.score ?? 0;

  return ranked
    .filter(
      (item) =>
        hasExactWords(item.lexical, item.phrase) ||
        item.score >= topScore - CLOSE_GAP
    )
    .flatMap((item) => {
      const matchLevel = classifyRetrieveMatch(item.score, topScore);
      if (!matchLevel && !hasExactWords(item.lexical, item.phrase)) {
        return [];
      }
      return [
        {
          ...item,
          matchLevel: matchLevel ?? "high",
          matchPercent: matchPercentFromScore(item.score),
        },
      ];
    })
    .slice(0, limit);
};
