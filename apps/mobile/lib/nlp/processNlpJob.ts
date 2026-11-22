import {
  getThoughtPlainText,
  isTextLikeThought,
  type NlpMetadataSource,
  type Thought,
  type ThoughtType,
} from "@repo/zod-schemas";
import { analyzeThought } from "./analyzeThought";
import { thoughtNlpSourceHash } from "./contentHash";
import { splitParagraphIntoThoughts } from "./splitParagraph";

export const NLP_DEBOUNCE_MS = 1000;

export type NlpJob = {
  thoughtId: string;
  type: ThoughtType;
  content: string;
  style?: "block" | "inline";
  sourceHash: string;
  fallbackCategoryId?: string;
  titleSource?: NlpMetadataSource;
  categorySource?: NlpMetadataSource;
  currentTitle?: string;
  structureLocked?: boolean;
};

export type NlpResultPiece = {
  text: string;
  title: string;
  semanticLabel: string;
  categoryId: string;
  style: "block" | "inline";
};

export type NlpJobResult = {
  thoughtId: string;
  sourceHash: string;
  pieces: NlpResultPiece[];
};

const headlineForThought = (text: string, semantic: string | null): string => {
  const label = semantic?.replace(/\s+/g, " ").trim() ?? "";
  if (label) return label;
  const words = text.split(/\s+/).filter(Boolean);
  return words.slice(0, 6).join(" ");
};

export const createNlpJob = (thought: Thought): NlpJob => ({
  thoughtId: thought.id,
  type: thought.type,
  content: getThoughtPlainText(thought),
  style: isTextLikeThought(thought) ? thought.content.style : undefined,
  sourceHash: thoughtNlpSourceHash(thought),
  fallbackCategoryId: thought.categoryId,
  titleSource: thought.titleSource === "user" ? "user" : "generated",
  categorySource: thought.categorySource === "user" ? "user" : "generated",
  currentTitle: thought.title,
  structureLocked: Boolean(thought.nlpStructureLocked),
});

const canSplitThoughtType = (type: NlpJob["type"]) =>
  type === "text" || type === "li" || type === "checkbox";

const processStructure = (job: NlpJob): string[] => {
  if (job.structureLocked) {
    return [job.content];
  }
  if (canSplitThoughtType(job.type)) {
    const pieces = splitParagraphIntoThoughts(job.content);
    return pieces.length > 0 ? pieces : [job.content];
  }
  return [job.content];
};

const ensureLeadingSpace = (text: string, needed: boolean): string => {
  const body = text.replace(/^[\s\u00a0]+/, "");
  if (!body) return text;
  if (!needed) return body;
  return ` ${body}`;
};

export type ClassifyNlpCategory = (
  text: string
) => string | null | Promise<string | null>;

const processMetadata = async (
  job: NlpJob,
  texts: string[],
  classify?: ClassifyNlpCategory
): Promise<NlpResultPiece[]> => {
  const pieces: NlpResultPiece[] = [];
  for (const [index, text] of texts.entries()) {
    const nlp = analyzeThought(text);
    const generatedTitle = headlineForThought(text, nlp.semanticLabel);
    const keepUserTitle =
      index === 0 &&
      job.titleSource === "user" &&
      Boolean(job.currentTitle?.trim());
    const keepUserCategory =
      index === 0 &&
      job.categorySource === "user" &&
      Boolean(job.fallbackCategoryId);
    let generatedCategory: string | undefined =
      nlp.category && nlp.categoryConfidence >= 0.35 ? nlp.category : undefined;
    if (!keepUserCategory && classify) {
      const decided = await classify(text);
      if (decided && decided !== "uncategorized") {
        generatedCategory = decided;
      }
    }
    const categoryId = keepUserCategory
      ? (job.fallbackCategoryId ?? "uncategorized")
      : (generatedCategory ??
        (index === 0
          ? job.fallbackCategoryId || "uncategorized"
          : "uncategorized"));
    const style =
      job.type === "text"
        ? index === 0
          ? job.style === "inline"
            ? "inline"
            : "block"
          : "inline"
        : "block";
    pieces.push({
      text: ensureLeadingSpace(
        text,
        job.type === "text" && (index > 0 || style === "inline")
      ),
      title: keepUserTitle ? (job.currentTitle ?? "") : generatedTitle,
      semanticLabel: nlp.semanticLabel ?? generatedTitle,
      categoryId,
      style,
    });
  }
  return pieces;
};

export const processNlpJob = async (
  job: NlpJob,
  classify?: ClassifyNlpCategory
): Promise<NlpJobResult> => ({
  thoughtId: job.thoughtId,
  sourceHash: job.sourceHash,
  pieces: await processMetadata(job, processStructure(job), classify),
});
