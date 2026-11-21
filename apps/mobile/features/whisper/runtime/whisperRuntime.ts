import type { WhisperContext } from "whisper.rn/index.js";

let whisperContext: WhisperContext | null = null;
let whisperModelId: string | null = null;

export const setWhisperRuntime = (
  context: WhisperContext | null,
  modelId: string | null = null
) => {
  whisperContext = context;
  whisperModelId = context ? modelId : null;
};

export const getWhisperRuntime = () => whisperContext;

export const getWhisperRuntimeModelId = () => whisperModelId;
