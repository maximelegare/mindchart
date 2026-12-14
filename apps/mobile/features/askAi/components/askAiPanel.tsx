import React from "react";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { useCanUseAiEngine } from "@/features/aiManager";
import { AskAiEmptySuggestions } from "./askAiEmptySuggestions";
import { AskAiMessageList } from "./askAiMessageList";
import { AskAiSetupRequired } from "./askAiSetupRequired";
import type { AskAiChat } from "../hooks/useAskAiChat";
import { ASK_AI_COMPOSER_REST_HEIGHT } from "./askAiComposer";
import { useAskAiEditorChrome } from "../context/askAiEditorChromeContext";
import { ASK_AI_TOOLBAR_GAP } from "../hooks/useAskAiKeyboardOverlap";

export const AskAiPanel = ({ chat }: { chat: AskAiChat }) => {
  const canUseLlamaChat = useCanUseAiEngine("llamaChat");
  const { messages, draftAssistant, status, isBusy, send } = chat;
  const showSuggestions =
    messages.length === 0 && status === "idle" && !draftAssistant;
  const { noteEditorLift, keyboardOverlap } = useAskAiEditorChrome();
  const composerSlot = ASK_AI_COMPOSER_REST_HEIGHT + ASK_AI_TOOLBAR_GAP;
  const conversationStyle = useAnimatedStyle(() => {
    const extra = keyboardOverlap.value;
    const lift =
      noteEditorLift.value > 0 && extra > 0
        ? Math.max(0, extra - composerSlot)
        : extra;
    return {
      marginBottom: composerSlot,
      transform: [{ translateY: -lift }],
    };
  });

  if (!canUseLlamaChat) {
    return <AskAiSetupRequired />;
  }

  return (
    <Animated.View className="min-h-0 flex-1" style={conversationStyle}>
      {showSuggestions ? (
        <AskAiEmptySuggestions disabled={isBusy} onSend={send} />
      ) : (
        <AskAiMessageList
          messages={messages}
          draftAssistant={draftAssistant}
          status={status}
          keyboardOverlap={keyboardOverlap}
        />
      )}
    </Animated.View>
  );
};
