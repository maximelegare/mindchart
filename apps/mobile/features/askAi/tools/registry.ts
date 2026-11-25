import { createNoteTool } from "./createNote";
import { retrieveNotesTool } from "./retrieveNotes";
import type { AiTool, OpenAiTool } from "./types";

export const ASK_AI_TOOLS: AiTool[] = [createNoteTool, retrieveNotesTool];

export const toOpenAITools = (tools: AiTool[] = ASK_AI_TOOLS): OpenAiTool[] =>
  tools.map((tool) => ({
    type: "function",
    function: {
      name: tool.name,
      description: tool.description,
      parameters: tool.parameters,
    },
  }));

export const getAskAiTool = (name: string) =>
  ASK_AI_TOOLS.find((tool) => tool.name === name);

export const parseToolArguments = (raw: string): unknown => {
  try {
    return JSON.parse(raw);
  } catch {
    return { summary: raw };
  }
};
