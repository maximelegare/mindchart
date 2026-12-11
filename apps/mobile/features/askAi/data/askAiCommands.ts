export const ASK_AI_COMMANDS = [
  {
    token: "/retrieve_content",
    toolName: "retrieve_notes",
  },
  {
    token: "/create_note",
    toolName: "create_note",
  },
] as const;

export type AskAiCommand = (typeof ASK_AI_COMMANDS)[number];
export type AskAiCommandToken = AskAiCommand["token"];
export type AskAiDirectToolName = AskAiCommand["toolName"];

const tokenAliases = (token: string) => {
  if (token.startsWith("/")) return [token, `@${token.slice(1)}`];
  if (token.startsWith("@")) return [token, `/${token.slice(1)}`];
  return [token];
};

export const getAskAiCommandByToken = (token: string) =>
  ASK_AI_COMMANDS.find((command) =>
    tokenAliases(command.token).includes(token)
  );

/** Tools whose token is a prefix of the in-progress slash query (`/` … no space). */
export const getAskAiSlashMatches = (value: string): AskAiCommand[] => {
  if (!value.startsWith("/") || /[\s\n]/.test(value)) return [];
  const query = value.toLowerCase();
  return ASK_AI_COMMANDS.filter((command) =>
    tokenAliases(command.token).some((token) =>
      token.toLowerCase().startsWith(query)
    )
  );
};

export const getAskAiCommandByTool = (toolName: string) =>
  ASK_AI_COMMANDS.find((command) => command.toolName === toolName);

export const parseAskAiCommand = (text: string) => {
  const trimmed = text.trim();
  for (const command of ASK_AI_COMMANDS) {
    for (const token of tokenAliases(command.token)) {
      if (trimmed === token) {
        return { command, content: "" };
      }
      if (trimmed.startsWith(`${token} `) || trimmed.startsWith(`${token}\n`)) {
        return { command, content: trimmed.slice(token.length).trim() };
      }
    }
  }
  return { command: null, content: trimmed };
};

export const formatAskAiCommandMessage = (
  token: AskAiCommandToken,
  content: string
) => `${token} ${content.trim()}`.trim();
