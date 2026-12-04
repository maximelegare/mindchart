import { EMBEDDINGS_MODELS } from "./models/embeddings/embeddingsModels";
import { CHAT_MODELS } from "./models/chat/chatModels";
import { DECISION_MODELS } from "./models/decision/decisionModels";
import { FUNCTION_MODELS } from "./models/function/functionModels";

export type ModelId =
  | keyof typeof EMBEDDINGS_MODELS
  | keyof typeof CHAT_MODELS
  | keyof typeof DECISION_MODELS
  | keyof typeof FUNCTION_MODELS;
