import { useCanUseAiEngine } from "@/features/aiManager";
import { hsl } from "@/utils/hsl";

export type AskAiSetupTone = "red" | "orange" | "green";
export type AskAiEngineImportance = "required" | "recommended" | "optional";

export function askAiSetupToneColor(
  tone: AskAiSetupTone,
  colorScheme: "light" | "dark"
) {
  if (tone === "red") return hsl("foreground-errors", colorScheme);
  if (tone === "orange") {
    return colorScheme === "dark" ? "hsl(32, 90%, 62%)" : "hsl(28, 85%, 46%)";
  }
  return hsl("primary", colorScheme);
}

export function askAiImportanceColor(
  importance: AskAiEngineImportance,
  colorScheme: "light" | "dark"
) {
  if (importance === "required") return askAiSetupToneColor("red", colorScheme);
  if (importance === "recommended") {
    return askAiSetupToneColor("orange", colorScheme);
  }
  return hsl("muted-foreground", colorScheme);
}

export function useAskAiSetupTone(): AskAiSetupTone {
  const chatReady = useCanUseAiEngine("llamaChat");
  const decisionReady = useCanUseAiEngine("llamaDecision");
  const embeddingsReady = useCanUseAiEngine("embeddings");
  if (!chatReady) return "red";
  if (!decisionReady || !embeddingsReady) return "orange";
  return "green";
}
