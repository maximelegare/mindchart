import React from "react";
import { Pressable, ScrollView, View } from "react-native";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import {
  KeyboardBackgroundView,
  useReanimatedKeyboardAnimation,
} from "react-native-keyboard-controller";
import { Typography } from "@/components/ui/typography";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";
import { ASK_AI_COMMANDS, type AskAiCommand } from "../data/askAiCommands";
import { useAskAiEditorChrome } from "../context/askAiEditorChromeContext";
import {
  askAiCommandCreateNoteLabel,
  askAiCommandRetrieveLabel,
} from "../labels/askAiLabels";

export const ASK_AI_CHIP_BAR_HEIGHT = 44;

const commandLabel = (command: AskAiCommand) =>
  command.token === "@retrieve_content"
    ? askAiCommandRetrieveLabel()
    : askAiCommandCreateNoteLabel();

const toolbarChipBackground = (
  colorScheme: "light" | "dark",
  active: boolean
) =>
  hsl("muted", colorScheme).replace(
    /^hsl\((.+)\)$/,
    `hsla($1, ${active ? 0.5 : 0.35})`
  );

export const AskAiComposerChips = ({
  enabled,
  selected,
  onSelect,
}: {
  enabled: boolean;
  selected: AskAiCommand | null;
  onSelect: (command: AskAiCommand) => void;
}) => {
  const { colorScheme } = useColorScheme();
  const { noteEditorActive } = useAskAiEditorChrome();
  const { progress } = useReanimatedKeyboardAnimation();
  const enabledSv = useSharedValue(enabled ? 1 : 0);
  enabledSv.value = enabled ? 1 : 0;

  const barStyle = useAnimatedStyle(() => {
    const shown =
      enabledSv.value > 0 && noteEditorActive.value === 0 ? progress.value : 0;
    return {
      height: interpolate(shown, [0, 1], [0, ASK_AI_CHIP_BAR_HEIGHT]),
      opacity: shown,
      pointerEvents: shown > 0.5 ? "auto" : "none",
    };
  });

  return (
    <Animated.View style={[{ overflow: "hidden" }, barStyle]}>
      <View
        style={{
          height: ASK_AI_CHIP_BAR_HEIGHT,
          justifyContent: "center",
        }}
      >
        {colorScheme === "dark" ? (
          <View
            pointerEvents="none"
            style={{
              position: "absolute",
              top: 0,
              right: 0,
              bottom: 0,
              left: 0,
              backgroundColor: "#000000",
            }}
          />
        ) : (
          <KeyboardBackgroundView
            pointerEvents="none"
            style={{
              position: "absolute",
              top: 0,
              right: 0,
              bottom: 0,
              left: 0,
            }}
          />
        )}
        <ScrollView
          horizontal
          keyboardShouldPersistTaps="always"
          keyboardDismissMode="none"
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{
            alignItems: "center",
            gap: 8,
            paddingHorizontal: 12,
            height: ASK_AI_CHIP_BAR_HEIGHT,
          }}
        >
          {ASK_AI_COMMANDS.map((command) => {
            const active = selected?.token === command.token;
            return (
              <Pressable
                key={command.token}
                onPressIn={() => {
                  onSelect(command);
                }}
                accessibilityRole="button"
                accessibilityLabel={commandLabel(command)}
                accessibilityState={{ selected: active }}
                className="h-9 items-center justify-center px-3"
                style={{
                  backgroundColor: toolbarChipBackground(colorScheme, active),
                  borderRadius: 8,
                }}
              >
                <Typography
                  variant="span"
                  style={{
                    color: hsl("foreground", colorScheme),
                    fontSize: 14,
                    lineHeight: 18,
                    includeFontPadding: false,
                    fontFamily: "QuicksandBold",
                  }}
                >
                  {commandLabel(command)}
                </Typography>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
    </Animated.View>
  );
};
