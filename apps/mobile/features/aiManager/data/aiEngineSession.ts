import type { AiEngineId, AiInitMode } from "./aiInitMode";

export type AiInitState = {
  engine: AiEngineId;
  mode: AiInitMode;
  modelId: string | null;
  available: boolean;
  ready: boolean;
};

export type AiEngineHandle = {
  engine: AiEngineId;
  snapshot: () => AiInitState;
  init: () => Promise<boolean>;
  unload: () => Promise<void>;
};
