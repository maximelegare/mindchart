import type { LlamaContext } from "llama.rn";

let functionContext: LlamaContext | null = null;
let functionModelId: string | null = null;

export const setFunctionRuntime = (
  context: LlamaContext | null,
  modelId: string | null = null
) => {
  functionContext = context;
  functionModelId = context ? modelId : null;
};

export const getFunctionRuntime = () => functionContext;

export const getFunctionRuntimeModelId = () => functionModelId;
