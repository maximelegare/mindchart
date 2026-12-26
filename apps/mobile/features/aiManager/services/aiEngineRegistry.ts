import type { AiEngineId } from "../data/aiInitMode";
import type { AiEngineHandle, AiInitState } from "../data/aiEngineSession";
import { getAiInitMode } from "./aiManager";
import { logAiEvent } from "./aiLog";
import { runWithAiEngine, type RunWithAiOptions } from "./runWithAiEngine";

const handles: Partial<Record<AiEngineId, AiEngineHandle>> = {};

export const setAiEngineHandle = (
  engine: AiEngineId,
  handle: AiEngineHandle
) => {
  handles[engine] = handle;
};

export const getAiEngineHandle = (engine: AiEngineId) => handles[engine];

const unavailableState = (engine: AiEngineId): AiInitState => ({
  engine,
  mode: getAiInitMode(engine),
  modelId: null,
  available: false,
  ready: false,
});

export async function runWithAi<T>(
  engine: AiEngineId,
  run: (state: AiInitState) => Promise<T>,
  options?: RunWithAiOptions
): Promise<T | undefined> {
  const handle = handles[engine];
  if (!handle) {
    const state = unavailableState(engine);
    logAiEvent(engine, "skipped (not registered)");
    return options?.optional ? run(state) : undefined;
  }
  return runWithAiEngine(handle, run, options);
}
