import type { ReactNode } from "react";
import { getAskAiCommandByToken, type AskAiCommand } from "./askAiCommands";
import {
  askAiSuggestionCreateNoteLabel,
  askAiSuggestionGiftIdeasLabel,
  askAiSuggestionRetrieveReadingLabel,
  askAiSuggestionWeatherMontrealLabel,
} from "../labels/askAiLabels";

export type AskAiSuggestionAction = "send" | "compose";

export type AskAiSuggestion = {
  id: string;
  action: AskAiSuggestionAction;
  text: string;
  label: () => ReactNode;
  command?: AskAiCommand;
};

export const ASK_AI_SUGGESTIONS: AskAiSuggestion[] = [
  {
    id: "retrieve-reading",
    action: "send",
    text: "Get me the content related to reading",
    label: askAiSuggestionRetrieveReadingLabel,
  },
  {
    id: "create-note",
    action: "compose",
    text: "",
    label: askAiSuggestionCreateNoteLabel,
    command: getAskAiCommandByToken("@create_note"),
  },
  {
    id: "weather-montreal",
    action: "send",
    text: "What is the weather in Montreal",
    label: askAiSuggestionWeatherMontrealLabel,
  },
  {
    id: "gift-ideas",
    action: "send",
    text: "Give me a list of gifts ideas for my girlfriend",
    label: askAiSuggestionGiftIdeasLabel,
  },
];
