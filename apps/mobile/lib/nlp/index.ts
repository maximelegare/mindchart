export { analyzeThought } from "./analyzeThought";
export { classifyCategory } from "./categoryClassifier";
export { detectLanguage } from "./language";
export {
  hashNlpSource,
  thoughtHasNlpText,
  thoughtNlpSourceHash,
} from "./contentHash";
export { needsNlp } from "./needsNlp";
export {
  cosineSimilarity,
  STRUCTURE_LOCK_SIMILARITY,
} from "./embeddingSimilarity";
export { resolveStructureLock } from "./resolveStructureLock";
export type { EmbedStructureText } from "./resolveStructureLock";
export {
  clearThoughtStructureLock,
  lockThoughtStructure,
} from "./structureLock";
export { NLP_DEBOUNCE_MS, createNlpJob, processNlpJob } from "./processNlpJob";
export type {
  ClassifyNlpCategory,
  NlpJob,
  NlpJobResult,
  NlpResultPiece,
} from "./processNlpJob";
export {
  analyzeSplitParagraphPieces,
  splitParagraphIntoThoughts,
} from "./splitParagraph";
export type { SplitParagraphPiece } from "./splitParagraph";
export {
  isDisplayableSemanticLabel,
  MIN_SEMANTIC_LABEL_CHARS,
  MIN_SOURCE_TEXT_CHARS,
} from "./labelQuality";
export { pickSemanticLabel } from "./semanticLabel";
export type {
  AnalyzeThoughtOptions,
  AnalyzeThoughtResult,
  NlpLanguage,
  ThoughtCategoryId,
} from "./types";
