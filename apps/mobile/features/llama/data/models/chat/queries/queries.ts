import { CHAT_MODELS } from "../chatModels";
import { LFM2_5_PROMPT } from "./generateNote/LFM2_5";
import { QWEN_3_PROMPT } from "./generateNote/QWEN_3";

export const CONTENT_MODEL_ID =
  "LFM2_5_350M_Q8" satisfies keyof typeof CHAT_MODELS;

export const QUERIES: Record<
  keyof typeof CHAT_MODELS,
  (input: string, options?: { categories?: string }) => string
> = {
  LFM2_5_350M_Q8: LFM2_5_PROMPT,
  QWEN3_1_7B: QWEN_3_PROMPT,
};
