const MIN_COSINE = 0.55;
const MIN_COSINE_WITH_LEXICAL = 0.5;
const LEXICAL_BOOST = 0.2;
const CLOSE_GAP = 0.05;

const GREEN_FLOOR = 0.62;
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
  score: number;
  matchLevel: AskAiMatchLevel;
  matchPercent: number;
};

export const rankRetrieveMatches = <T>(
  items: Array<T & { cosine: number; haystack: string }>,
  query: string,
  limit: number
): RankedRetrieveMatch<T>[] => {
  const tokens = retrieveQueryTokens(query);
  const ranked = items
    .map((item) => {
      const lexical = lexicalOverlap(item.haystack, tokens);
      return {
        ...item,
        lexical,
        score: item.cosine + LEXICAL_BOOST * lexical,
      };
    })
    .filter((item) => {
      const minCosine =
        item.lexical >= 1 ? MIN_COSINE_WITH_LEXICAL : MIN_COSINE;
      return item.cosine >= minCosine;
    })
    .sort((left, right) => right.score - left.score);

  if (ranked.length === 0) return [];

  const topCosine = Math.max(...ranked.map((item) => item.cosine));

  return ranked
    .filter((item) => item.cosine >= topCosine - CLOSE_GAP)
    .flatMap((item) => {
      const matchLevel = classifyRetrieveMatch(item.cosine, topCosine);
      if (!matchLevel) return [];
      return [
        {
          ...item,
          matchLevel,
          matchPercent: matchPercentFromScore(item.score),
        },
      ];
    })
    .slice(0, limit);
};
