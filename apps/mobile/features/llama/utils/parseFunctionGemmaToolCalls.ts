import type { ToolCall } from "llama.rn";
import { sanitizeToolCalls } from "./sanitizeLlamaMessages";

const NATIVE_CALL_RE =
  /(?:<start_function_call>\s*)?call:([A-Za-z_][\w]*)\s*\{([\s\S]*?)\}(?:\s*<end_function_call>)?/g;
const XML_TOOL_CALL_RE = /<tool_call>\s*([\s\S]*?)<\/tool_call>/gi;
const ESCAPED_ARG_RE = /([A-Za-z_][\w]*):<escape>([\s\S]*?)<escape>/g;
const BARE_ARG_RE = /([A-Za-z_][\w]*)\s*:\s*(?:"([^"]*)"|'([^']*)'|([^,}<]+))/g;

const asRecord = (value: unknown): Record<string, unknown> | null => {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return null;
};

const parseArgObject = (value: unknown): Record<string, unknown> => {
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return {};
    try {
      const parsed = JSON.parse(trimmed) as unknown;
      return asRecord(parsed) ?? { query: trimmed, summary: trimmed };
    } catch {
      const native = parseFunctionGemmaArguments(trimmed);
      if (Object.keys(native).length) return native;
      return { query: trimmed, summary: trimmed };
    }
  }
  return asRecord(value) ?? {};
};

export const parseFunctionGemmaArguments = (
  body: string
): Record<string, string> => {
  const args: Record<string, string> = {};
  const trimmed = body.trim();
  if (!trimmed) return args;

  ESCAPED_ARG_RE.lastIndex = 0;
  BARE_ARG_RE.lastIndex = 0;
  for (const match of trimmed.matchAll(ESCAPED_ARG_RE)) {
    args[match[1]] = match[2].trim();
  }
  if (Object.keys(args).length) return args;

  if (trimmed.startsWith("{")) {
    try {
      const parsed = asRecord(JSON.parse(trimmed));
      if (parsed) {
        for (const [key, value] of Object.entries(parsed)) {
          if (value == null) continue;
          args[key] = typeof value === "string" ? value : JSON.stringify(value);
        }
        if (Object.keys(args).length) return args;
      }
    } catch {
      // Fall through to bare key:value pairs.
    }
  }

  for (const match of trimmed.matchAll(BARE_ARG_RE)) {
    args[match[1]] = (match[2] ?? match[3] ?? match[4] ?? "").trim();
  }
  return args;
};

const toToolCall = (
  name: string,
  args: Record<string, unknown>,
  index: number
): ToolCall => ({
  type: "function",
  id: `call_${index}`,
  function: {
    name,
    arguments: JSON.stringify(args),
  },
});

const parseJsonToolPayload = (
  raw: string
): { name: string; args: Record<string, unknown> } | null => {
  try {
    const parsed = JSON.parse(raw.trim()) as unknown;
    const record = asRecord(parsed);
    if (!record) return null;
    const nested = asRecord(record.function);
    const name =
      (typeof record.name === "string" && record.name) ||
      (typeof nested?.name === "string" && nested.name) ||
      (typeof record.tool === "string" && record.tool) ||
      "";
    if (!name.trim()) return null;
    const args = parseArgObject(
      record.arguments ??
        record.parameters ??
        record.args ??
        nested?.arguments ??
        nested?.parameters
    );
    return { name: name.trim(), args };
  } catch {
    return null;
  }
};

export const parseFunctionGemmaToolCalls = (
  text: string
): ToolCall[] | undefined => {
  if (!text.trim()) return undefined;
  const calls: ToolCall[] = [];

  NATIVE_CALL_RE.lastIndex = 0;
  XML_TOOL_CALL_RE.lastIndex = 0;
  for (const match of text.matchAll(NATIVE_CALL_RE)) {
    calls.push(
      toToolCall(
        match[1],
        parseFunctionGemmaArguments(match[2] ?? ""),
        calls.length
      )
    );
  }
  if (calls.length) return sanitizeToolCalls(calls);

  for (const match of text.matchAll(XML_TOOL_CALL_RE)) {
    const parsed = parseJsonToolPayload(match[1] ?? "");
    if (!parsed) continue;
    calls.push(toToolCall(parsed.name, parsed.args, calls.length));
  }
  if (calls.length) return sanitizeToolCalls(calls);

  const json = parseJsonToolPayload(text);
  if (json) return sanitizeToolCalls([toToolCall(json.name, json.args, 0)]);

  return undefined;
};
