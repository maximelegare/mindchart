export const ASK_AI_COMMANDS = [
  {
    token: "@retrieve_content",
    toolName: "retrieve_notes",
  },
  {
    token: "@create_note",
    toolName: "create_note",
  },
] as const;

export type AskAiCommand = (typeof ASK_AI_COMMANDS)[number];
export type AskAiCommandToken = AskAiCommand["token"];
export type AskAiDirectToolName = AskAiCommand["toolName"];

export const getAskAiCommandByToken = (token: string) =>
  ASK_AI_COMMANDS.find((command) => command.token === token);

export const getAskAiCommandByTool = (toolName: string) =>
  ASK_AI_COMMANDS.find((command) => command.toolName === toolName);

export const parseAskAiCommand = (text: string) => {
  const trimmed = text.trim();
  for (const command of ASK_AI_COMMANDS) {
    if (trimmed === command.token) {
      return { command, content: "" };
    }
    if (
      trimmed.startsWith(`${command.token} `) ||
      trimmed.startsWith(`${command.token}\n`)
    ) {
      return { command, content: trimmed.slice(command.token.length).trim() };
    }
  }
  return { command: null, content: trimmed };
};

export const formatAskAiCommandMessage = (
  token: AskAiCommandToken,
  content: string
) => `${token} ${content.trim()}`.trim();
