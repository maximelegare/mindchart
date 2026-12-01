import { parseFunctionGemmaArguments } from "@/features/llama/utils/parseFunctionGemmaToolCalls";
import { createNoteTool } from "./createNote";
import { retrieveNotesTool } from "./retrieveNotes";
import type { AiTool, OpenAiTool } from "./types";

export const ASK_AI_TOOLS: AiTool[] = [retrieveNotesTool, createNoteTool];

const CREATE_INTENT = /\b(create|save|capture|write|draft|make|add|take)\b/i;
const RETRIEVE_INTENT =
  /\b(get|show|find|search|retrieve|look(?:ing)?\s*up|related|from my notes|did i (?:write|save|note))\b/i;

const TOOL_ALIASES: Record<string, string> = {
  retrieve_notes: "retrieve_notes",
  retrievenotes: "retrieve_notes",
  retrieve_content: "retrieve_notes",
  retrievecontent: "retrieve_notes",
  get_notes: "retrieve_notes",
  search_notes: "retrieve_notes",
  find_notes: "retrieve_notes",
  retrieve: "retrieve_notes",
  create_note: "create_note",
  createnote: "create_note",
  save_note: "create_note",
  create: "create_note",
};

export const toOpenAITools = (tools: AiTool[] = ASK_AI_TOOLS): OpenAiTool[] =>
  tools.map((tool) => ({
    type: "function",
    function: {
      name: tool.name,
      description: tool.description,
      parameters: tool.parameters,
    },
  }));

export const getAskAiTool = (name: string) => {
  const normalized = name
    .trim()
    .replace(/[\s-]+/g, "_")
    .toLowerCase();
  const resolved = TOOL_ALIASES[normalized] ?? name.trim();
  return ASK_AI_TOOLS.find((tool) => tool.name === resolved);
};

export const shouldRetrieveExistingNotes = (userText: string) =>
  RETRIEVE_INTENT.test(userText) && !CREATE_INTENT.test(userText);

export const resolveAskAiRoutedTool = (name: string, userText: string) => {
  const tool = getAskAiTool(name);
  if (!tool) return tool;
  if (tool.name !== "create_note") return tool;
  if (shouldRetrieveExistingNotes(userText)) {
    return getAskAiTool("retrieve_notes") ?? tool;
  }
  return tool;
};

export const parseToolArguments = (raw: string): unknown => {
  const trimmed = raw.trim();
  if (!trimmed) return {};
  try {
    return JSON.parse(trimmed);
  } catch {
    const native = parseFunctionGemmaArguments(trimmed);
    if (Object.keys(native).length) return native;
    return { query: trimmed, summary: trimmed };
  }
};
