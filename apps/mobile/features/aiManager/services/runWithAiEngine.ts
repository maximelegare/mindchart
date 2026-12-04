import type { AiEngineId } from "../data/aiInitMode";
import type { AiEngineHandle, AiInitState } from "../data/aiEngineSession";
import { logAiEvent } from "./aiLog";

const engineLabel = (state: Pick<AiInitState, "engine" | "modelId">) =>
  state.modelId ? `${state.engine} (${state.modelId})` : state.engine;

export type RunWithAiOptions = {
  optional?: boolean;
};

const inFlight: Record<AiEngineId, number> = {
  whisper: 0,
  llamaChat: 0,
  llamaFunction: 0,
  llamaDecision: 0,
  embeddings: 0,
};

const initLocks: Partial<Record<AiEngineId, Promise<boolean>>> = {};

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitUntilReady(handle: AiEngineHandle, timeoutMs = 60_000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    if (handle.snapshot().ready) return true;
    await wait(50);
  }
  return handle.snapshot().ready;
}

async function ensureReady(handle: AiEngineHandle) {
  if (handle.snapshot().ready) return true;

  const pending = initLocks[handle.engine];
  if (pending) return pending;

  const task = (async () => {
    if (handle.snapshot().ready) return true;
    try {
      if (await handle.init()) return true;
    } catch (error) {
      console.warn(
        `[AI] ${engineLabel(handle.snapshot())} failed to init:`,
        error
      );
      return false;
    }
    return waitUntilReady(handle);
  })();

  initLocks[handle.engine] = task;
  try {
    return await task;
  } finally {
    if (initLocks[handle.engine] === task) {
      delete initLocks[handle.engine];
    }
  }
}

async function releaseIfAuto(handle: AiEngineHandle, state: AiInitState) {
  if (state.mode !== "auto" || inFlight[handle.engine] > 0) return;
  try {
    await handle.unload();
  } catch (error) {
    console.warn(`[AI] ${engineLabel(state)} failed to unload:`, error);
  }
}

export async function runWithAiEngine<T>(
  handle: AiEngineHandle,
  run: (state: AiInitState) => Promise<T>,
  options?: RunWithAiOptions
): Promise<T | undefined> {
  const state = handle.snapshot();
  const optional = options?.optional === true;

  if (state.mode === "disabled" || !state.available) {
    logAiEvent(
      state.engine,
      state.mode === "disabled"
        ? "skipped (disabled)"
        : "skipped (not downloaded)",
      state.modelId
    );
    return optional ? run(state) : undefined;
  }

  inFlight[handle.engine] += 1;
  try {
    if (!state.ready) {
      const ready = await ensureReady(handle);
      if (!ready) {
        logAiEvent(state.engine, "skipped (init failed)", state.modelId);
        return optional ? run(handle.snapshot()) : undefined;
      }
    }

    const readyState: AiInitState = { ...handle.snapshot(), ready: true };
    return await run(readyState);
  } finally {
    inFlight[handle.engine] -= 1;
    await releaseIfAuto(handle, state);
  }
}
