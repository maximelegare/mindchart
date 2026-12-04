export type EmbeddingTask =
  | "query"
  | "document"
  | "clustering"
  | "classification";

/** EmbeddingGemma task prefixes (ggml-org / Google). */
export const formatEmbeddingInput = (text: string, task: EmbeddingTask) => {
  const content = text.trim();
  switch (task) {
    case "query":
      return `task: search result | query: ${content}`;
    case "document":
      return `title: none | text: ${content}`;
    case "clustering":
      return `task: clustering | query: ${content}`;
    case "classification":
      return `task: classification | query: ${content}`;
    default:
      return content;
  }
};
