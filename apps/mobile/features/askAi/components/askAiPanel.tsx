import React from "react";
import { View } from "react-native";
import { useReanimatedKeyboardAnimation } from "react-native-keyboard-controller";
import Animated, {
  interpolate,
  useAnimatedStyle,
} from "react-native-reanimated";
import { useRouter } from "expo-router";
import { LAYOUT_SIZES } from "@/components/layout/constants";
import { Button } from "@/components/ui/button";
import { Typography } from "@/components/ui/typography";
import { useCanUseAiEngine } from "@/features/aiManager";
import { AskAiEmptySuggestions } from "./askAiEmptySuggestions";
import { AskAiMessageList } from "./askAiMessageList";
import type { AskAiChat } from "../hooks/useAskAiChat";
import { ASK_AI_COMPOSER_REST_HEIGHT } from "./askAiComposer";
import { ASK_AI_CHIP_BAR_HEIGHT } from "./askAiComposerChips";
import { useAskAiEditorChrome } from "../context/askAiEditorChromeContext";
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
  const { composerExtraHeight, noteEditorActive, toolsProgress } =
    useAskAiEditorChrome();
  const { height: keyboardHeight, progress } = useReanimatedKeyboardAnimation();
  // `height` is negative while the keyboard is open (KeyboardStickyView uses
  // `height + offset`). Treating it as a positive padding kept the thread still.
  const conversationStyle = useAnimatedStyle(() => {
    const offset = interpolate(
      progress.value,
      [0, 1],
      [0, LAYOUT_SIZES.TAB_BAR_HEIGHT + LAYOUT_SIZES.TAB_TOP_RADIUS]
    );
    const chips =
      noteEditorActive.value > 0
        ? 0
        : interpolate(toolsProgress.value, [0, 1], [0, ASK_AI_CHIP_BAR_HEIGHT]);
    return {
      marginBottom:
        ASK_AI_COMPOSER_REST_HEIGHT + composerExtraHeight.value + chips,
      transform: [{ translateY: keyboardHeight.value + offset }],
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
        />
      )}
    </Animated.View>
  );
};
