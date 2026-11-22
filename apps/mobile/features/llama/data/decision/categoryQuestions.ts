import type { CategoryKey } from "@repo/sqlite";

const CLASSIFIABLE_CATEGORY_CRITERIA = {
  idea: "a new idea, insight, concept, or proposal",
  problem: "a problem, issue, blocker, or difficulty",
  question: "a question being asked or something the writer wants to know",
  action: "a task, to-do, next step, or action to take",
  fact: "a fact, statement of information, or known detail",
  observation: "something noticed, observed, or remarked without a conclusion",
  hypothesis: "a guess, hypothesis, or possible explanation",
  item: "an item, object, or list entry",
} as const satisfies Record<Exclude<CategoryKey, "uncategorized">, string>;

export const CATEGORY_DECISION_QUESTIONS = {
  category: {
    type: "choice" as const,
    instructions: "Which thought category best fits this text?",
    criteria: CLASSIFIABLE_CATEGORY_CRITERIA,
  },
};

export const isClassifiableCategoryKey = (
  value: string
): value is Exclude<CategoryKey, "uncategorized"> =>
  value in CLASSIFIABLE_CATEGORY_CRITERIA;

export const DECISION_CATEGORY_MIN_CONFIDENCE = 0.2;
