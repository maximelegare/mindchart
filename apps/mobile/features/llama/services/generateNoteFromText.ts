import type { Note, Thought } from "@repo/zod-schemas";
import { getChatRuntime, getChatRuntimeModelId } from "../runtime/chatRuntime";
import { CONTENT_MODEL_ID, QUERIES } from "../data/models/chat/queries/queries";
import { GENERATED_NOTE_JSON_SCHEMA } from "../data/models/chat/queries/generateNote/generatedNoteJsonSchema";
import { stringToJson } from "../utils/stringToJson";
import { logAiEvent } from "@/features/aiManager/services/aiLog";
import {
  formatNote,
  type ClassifyThoughtCategory,
} from "@/features/notes/noteCreation/features/generateNote/utils/formatNote";

export const generateNoteFromText = async (
  transcript: string,
  classify: ClassifyThoughtCategory
): Promise<{ note: Note; thoughts: Thought[] }> => {
  const chatContext = getChatRuntime();
  if (!chatContext) {
    throw new Error("Chat model is not available");
  }

  const modelId = getChatRuntimeModelId();
  const promptFn =
    modelId && modelId in QUERIES
      ? QUERIES[modelId as keyof typeof QUERIES]
      : QUERIES[CONTENT_MODEL_ID];
  const prompt = promptFn(transcript);

  logAiEvent("llamaChat", "run", modelId);
  const { text } = await chatContext.completion({
    prompt: `User: ${prompt}\nAssistant:`,
    n_predict: 1000,
    temperature: 0.1,
    n_threads: 4,
    top_p: 0.9,
    stop: ["User:", "</s>", "<|im_end|>"],
    enable_thinking: false,
    response_format: {
      type: "json_schema",
      json_schema: {
        strict: true,
        schema: GENERATED_NOTE_JSON_SCHEMA,
      },
    },
  });

  const chatResponseJson = stringToJson(text ?? "");
  if (!chatResponseJson) {
    throw new Error("Response is not valid JSON");
  }

  return formatNote(chatResponseJson, transcript, classify);
};
