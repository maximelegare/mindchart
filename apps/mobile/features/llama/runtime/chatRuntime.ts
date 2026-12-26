import type { LlamaContext } from "llama.rn";

let chatContext: LlamaContext | null = null;
let chatModelId: string | null = null;

export const setChatRuntime = (
  context: LlamaContext | null,
  modelId: string | null = null
) => {
  chatContext = context;
  chatModelId = context ? modelId : null;
};

export const getChatRuntime = () => chatContext;

export const getChatRuntimeModelId = () => chatModelId;
