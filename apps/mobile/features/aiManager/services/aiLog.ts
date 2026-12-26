export const logAiEvent = (
  engine: string,
  event: string,
  modelId?: string | null
) => {
  const model = modelId ? ` (${modelId})` : "";
  console.log(`[AI] ${engine}${model} ${event}`);
};
