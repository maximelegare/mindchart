/**
 * Registry of embedding owners. Add a kind here when a new table needs
 * vectors so generation stays split per owner instead of growing one
 * catch-all embed function.
 */
export const EMBEDDING_JOB_KINDS = ["thought", "title", "folder"] as const;

export type EmbeddingJobKind = (typeof EMBEDDING_JOB_KINDS)[number];

export type EmbeddingJobContext<
  TThought = unknown,
  TNote = unknown,
  TFolder = unknown,
> = {
  thoughts?: TThought[];
  notes?: TNote[];
  folders?: TFolder[];
};
