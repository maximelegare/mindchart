export const AI_ENGINE_IDS = [
  "whisper",
  "llamaChat",
  "llamaFunction",
  "llamaDecision",
  "embeddings",
] as const;

export type AiEngineId = (typeof AI_ENGINE_IDS)[number];

export const AI_INIT_MODES = ["launch", "auto", "disabled"] as const;

export type AiInitMode = (typeof AI_INIT_MODES)[number];

export type AiInitModes = Record<AiEngineId, AiInitMode>;

export const DEFAULT_AI_INIT_MODES: AiInitModes = {
  whisper: "auto",
  llamaChat: "auto",
  llamaFunction: "auto",
  llamaDecision: "auto",
  embeddings: "auto",
};

export const isAiInitMode = (value: unknown): value is AiInitMode =>
  typeof value === "string" &&
  (AI_INIT_MODES as readonly string[]).includes(value);

export const ensureAiInitMode = (
  value: unknown,
  fallback: AiInitMode
): AiInitMode => (isAiInitMode(value) ? value : fallback);

export const ensureAiInitModes = (
  value?: Partial<Record<string, unknown>> | null
): AiInitModes => ({
  whisper: ensureAiInitMode(value?.whisper, DEFAULT_AI_INIT_MODES.whisper),
  llamaChat: ensureAiInitMode(
    value?.llamaChat,
    DEFAULT_AI_INIT_MODES.llamaChat
  ),
  llamaFunction: ensureAiInitMode(
    value?.llamaFunction,
    DEFAULT_AI_INIT_MODES.llamaFunction
  ),
  llamaDecision: ensureAiInitMode(
    value?.llamaDecision,
    DEFAULT_AI_INIT_MODES.llamaDecision
  ),
  embeddings: ensureAiInitMode(
    value?.embeddings,
    DEFAULT_AI_INIT_MODES.embeddings
  ),
});
