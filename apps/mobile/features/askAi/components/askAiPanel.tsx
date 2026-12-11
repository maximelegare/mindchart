import React from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useReanimatedKeyboardAnimation } from "react-native-keyboard-controller";
import Animated, {
  interpolate,
  useAnimatedStyle,
} from "react-native-reanimated";
import { useRouter } from "expo-router";
import { Button } from "@/components/ui/button";
import { Typography } from "@/components/ui/typography";
import { useCanUseAiEngine } from "@/features/aiManager";
import { AskAiEmptySuggestions } from "./askAiEmptySuggestions";
import { AskAiMessageList } from "./askAiMessageList";
import type { AskAiChat } from "../hooks/useAskAiChat";
import { ASK_AI_COMPOSER_REST_HEIGHT } from "./askAiComposer";
import { useAskAiEditorChrome } from "../context/askAiEditorChromeContext";
import {
  ASK_AI_KEYBOARD_GAP,
  ASK_AI_KEYBOARD_OFFSET,
  ASK_AI_TOOLBAR_GAP,
  useAskAiKeyboardOverlap,
} from "../hooks/useAskAiKeyboardOverlap";
import { askAiLlamaRequiredMessage } from "../labels/askAiLabels";

const AskAiRequired = () => {
  const router = useRouter();

  return (
    <View className="flex-1 items-center justify-center gap-4 px-6">
      <Typography className="text-center text-foreground">
        {askAiLlamaRequiredMessage()}
      </Typography>
      <Button
        variant="outline"
        size="sm"
        onPress={() => {
          router.push("/settings");
        }}
      >
        <Typography className="font-semibold text-foreground">
          Go to Settings
        </Typography>
      </Button>
    </View>
  );
};

export const AskAiPanel = ({ chat }: { chat: AskAiChat }) => {
  const canUseLlamaChat = useCanUseAiEngine("llamaChat");
  const { messages, draftAssistant, status, isBusy, send } = chat;
  const showSuggestions =
    messages.length === 0 && status === "idle" && !draftAssistant;
  const { noteEditorActive } = useAskAiEditorChrome();
  const insets = useSafeAreaInsets();
  const keyboardOverlap = useAskAiKeyboardOverlap();
  const { height: keyboardHeight, progress } = useReanimatedKeyboardAnimation();
  const openedOffset =
    ASK_AI_KEYBOARD_OFFSET - ASK_AI_KEYBOARD_GAP + insets.bottom;
  const conversationStyle = useAnimatedStyle(() => {
    const editing = noteEditorActive.value > 0;
    const offset = interpolate(progress.value, [0, 1], [0, openedOffset]);
    const keyboardExtra = editing
      ? 0
      : Math.max(0, -keyboardHeight.value - offset);
    return {
      marginBottom:
        ASK_AI_COMPOSER_REST_HEIGHT + ASK_AI_TOOLBAR_GAP + keyboardExtra,
      transform: [
        {
          translateY: editing ? keyboardHeight.value + offset : 0,
        },
      ],
    };
  });

  if (!canUseLlamaChat) {
    return <AskAiRequired />;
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
