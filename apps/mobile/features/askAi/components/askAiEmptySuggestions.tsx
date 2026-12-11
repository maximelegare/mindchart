import { Pressable, View } from "react-native";
import Animated, {
  type SharedValue,
  useAnimatedStyle,
} from "react-native-reanimated";
import { Icon } from "@/components/ui/icons/icon";
import { Typography } from "@/components/ui/typography";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";
import type { AskAiSendOptions } from "../hooks/useAskAiChat";
import { useAskAiComposerPrefillStore } from "../context/askAiComposerPrefillStore";
import {
  ASK_AI_SUGGESTIONS,
  type AskAiSuggestion,
} from "../data/askAiSuggestions";
import { AskAiTitleLabel } from "../labels/askAiLabels";

export const AskAiEmptySuggestions = ({
  disabled,
  onSend,
  keyboardOverlap,
}: {
  disabled: boolean;
  onSend: (text: string, options?: AskAiSendOptions) => Promise<void> | void;
  keyboardOverlap: SharedValue<number>;
}) => {
  const { colorScheme } = useColorScheme();
  const backgroundColor = hsl("muted", colorScheme);
  const overlapStyle = useAnimatedStyle(() => ({
    paddingBottom: keyboardOverlap.value,
  }));

  const handlePress = (suggestion: AskAiSuggestion) => {
    if (disabled) return;
    if (suggestion.action === "compose") {
      useAskAiComposerPrefillStore.getState().prefill({
        text: suggestion.text,
        command: suggestion.command ?? null,
      });
      return;
    }
    void onSend(
      suggestion.text,
      suggestion.command ? { command: suggestion.command } : undefined
    );
  };

  return (
    <Animated.View
      className="flex-1 items-center justify-center px-6"
      style={overlapStyle}
    >
      <View className="mb-5 flex-row items-center justify-center gap-2">
        <Icon name="sparkles" size={22} color="foreground" />
        <Typography variant="h3" className="text-foreground">
          <AskAiTitleLabel />
        </Typography>
      </View>
      <View className="w-full max-w-sm gap-3">
        {ASK_AI_SUGGESTIONS.map((suggestion) => (
          <Pressable
            key={suggestion.id}
            disabled={disabled}
            onPress={() => {
              handlePress(suggestion);
            }}
            accessibilityRole="button"
            accessibilityLabel={
              suggestion.text.trim() || String(suggestion.label())
            }
            className="rounded-2xl px-4 py-3"
            style={{
              backgroundColor,
              opacity: disabled ? 0.5 : 1,
            }}
          >
            <Typography className="text-center text-foreground">
              {suggestion.label()}
            </Typography>
          </Pressable>
        ))}
      </View>
    </Animated.View>
  );
};
