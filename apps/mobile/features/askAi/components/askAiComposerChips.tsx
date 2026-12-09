import React from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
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
  askAiToolsSectionLabel,
} from "../labels/askAiLabels";

export const ASK_AI_CHIP_BAR_HEIGHT = 66;

const commandLabel = (command: AskAiCommand) =>
  command.toolName === "retrieve_notes"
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
  const { noteEditorActive, toolsProgress } = useAskAiEditorChrome();
  const { progress: keyboardProgress } = useReanimatedKeyboardAnimation();
  const enabledSv = useSharedValue(enabled ? 1 : 0);
  enabledSv.value = enabled ? 1 : 0;
  const inputBackground = hsl("footer", colorScheme);
  const labelColor = hsl("muted-foreground", colorScheme);

  const keyboardFillStyle = useAnimatedStyle(() => ({
    opacity: keyboardProgress.value,
  }));

  const barStyle = useAnimatedStyle(() => {
    const shown =
      enabledSv.value > 0 && noteEditorActive.value === 0
        ? toolsProgress.value
        : 0;
    return {
      height: interpolate(shown, [0, 1], [0, ASK_AI_CHIP_BAR_HEIGHT]),
      pointerEvents: shown > 0.5 ? "auto" : "none",
    };
  });

  const slideStyle = useAnimatedStyle(() => {
    const shown =
      enabledSv.value > 0 && noteEditorActive.value === 0
        ? toolsProgress.value
        : 0;
    return {
      transform: [
        {
          translateY: interpolate(shown, [0, 1], [ASK_AI_CHIP_BAR_HEIGHT, 0]),
        },
      ],
    };
  });

  return (
    <Animated.View style={[{ overflow: "hidden" }, barStyle]}>
      <Animated.View
        style={[
          {
            height: ASK_AI_CHIP_BAR_HEIGHT,
            justifyContent: "flex-end",
            paddingBottom: 6,
          },
          slideStyle,
        ]}
      >
        <View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: inputBackground },
          ]}
        />
        <Animated.View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, keyboardFillStyle]}
        >
          {colorScheme === "dark" ? (
            <View
              style={[StyleSheet.absoluteFill, { backgroundColor: "#000000" }]}
            />
          ) : (
            <KeyboardBackgroundView style={StyleSheet.absoluteFill} />
          )}
        </Animated.View>
        <Typography
          variant="span"
          pointerEvents="none"
          style={{
            paddingHorizontal: 12,
            paddingBottom: 4,
            color: labelColor,
            fontSize: 11,
            lineHeight: 14,
            includeFontPadding: false,
            fontFamily: "QuicksandBold",
            opacity: 0.85,
          }}
        >
          {askAiToolsSectionLabel()}
        </Typography>
        <ScrollView
          horizontal
          keyboardShouldPersistTaps="always"
          keyboardDismissMode="none"
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{
            alignItems: "center",
            gap: 8,
            paddingHorizontal: 12,
            height: 36,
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
      </Animated.View>
    </Animated.View>
  );
};
