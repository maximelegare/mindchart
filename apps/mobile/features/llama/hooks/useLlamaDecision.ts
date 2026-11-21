import { useCallback, useContext } from "react";
import { LlamaContextInstance } from "@/features/llama/context/llamaContext";
import { classifyCategory } from "@/features/categories/utils/classifyCategory";
import type { CategoryKey } from "@repo/sqlite";
import { ModelId } from "../data/types";
import {
  getDecisionRuntime,
  tryDecideThoughtCategory,
} from "../runtime/decisionRuntime";

export const useLlamaDecision = () => {
  const context = useContext(LlamaContextInstance);
  if (!context) {
    throw new Error("useLlamaDecision must be used within a LlamaProvider");
  }

  const classifyThoughtCategory = useCallback(
    async (text: string): Promise<CategoryKey> => {
      const decided = await tryDecideThoughtCategory(text);
      return decided ?? classifyCategory(text);
    },
    [context.currentDecisionModelId, context.decisionContext]
  );

  return {
    ...context,
    classifyThoughtCategory,
    currentModelId: context.currentDecisionModelId as ModelId,
    isReady:
      !!(getDecisionRuntime() ?? context.decisionContext) &&
      !context.isInitializingDecision &&
      !context.isDownloading,
  };
};
