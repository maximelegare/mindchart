import type { LlamaContext } from "llama.rn";
import { logAiEvent } from "@/features/aiManager/services/aiLog";
import type { CategoryKey } from "@repo/sqlite";
import { DECISION_MODELS } from "../data/models/decision/decisionModels";
import {
  CATEGORY_DECISION_QUESTIONS,
  DECISION_CATEGORY_MIN_CONFIDENCE,
  isClassifiableCategoryKey,
} from "../data/decision/categoryQuestions";

type DecisionRuntime = {
  context: LlamaContext | null;
  modelId: string | null;
};

let runtime: DecisionRuntime = { context: null, modelId: null };

export const setDecisionRuntime = (next: DecisionRuntime) => {
  runtime = next;
};

export const getDecisionRuntime = () => runtime.context;

export const getDecisionRuntimeModelId = () => runtime.modelId;

const decisionModelLabel = (modelId: string | null) => {
  if (modelId && modelId in DECISION_MODELS) {
    return DECISION_MODELS[modelId as keyof typeof DECISION_MODELS].name;
  }
  return modelId ?? "unknown";
};

/** Returns a category when a decision model is loaded and confident; otherwise null. */
export const tryDecideThoughtCategory = async (
  text: string
): Promise<CategoryKey | null> => {
  const { context, modelId } = runtime;
  if (!context || typeof context.decide !== "function") {
    return null;
  }

  const modelName = decisionModelLabel(modelId);
  logAiEvent("llamaDecision", "run", modelId);
  try {
    const result = await context.decide({
      state: text,
      questions: CATEGORY_DECISION_QUESTIONS,
    });
    const answer = result.answers.category;
    if (answer.type !== "choice") {
      console.log(`[Decision] ${modelName} returned ${answer.type}, using NLP`);
      return null;
    }

    const choice = answer.choice;
    const confidence = answer.confidence ?? 0;
    if (
      !choice ||
      !isClassifiableCategoryKey(choice) ||
      confidence < DECISION_CATEGORY_MIN_CONFIDENCE
    ) {
      console.log(
        `[Decision] ${modelName} skipped (${choice ?? "none"}, confidence ${confidence.toFixed(2)}), using NLP`
      );
      return null;
    }

    console.log(
      `[Decision] ${modelName} used → ${choice} (confidence ${confidence.toFixed(2)})`
    );
    return choice;
  } catch (error) {
    console.warn(`[Decision] ${modelName} failed, using NLP:`, error);
    return null;
  }
};
