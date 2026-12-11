import React from "react";
import { Pressable, View } from "react-native";
import Animated, {
  Easing,
  withTiming,
  type EntryExitAnimationFunction,
} from "react-native-reanimated";
import { Typography } from "@/components/ui/typography";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";
import type { AskAiCommand } from "../data/askAiCommands";
import {
  askAiCommandCreateNoteDescription,
  askAiCommandRetrieveDescription,
  askAiToolsSectionLabel,
} from "../labels/askAiLabels";
import { commandTokenLabel } from "./askAiCommandToken";

const MENU_MS = 140;
const MENU_DISTANCE = 8;
const MENU_EASING = Easing.out(Easing.cubic);

const menuEnter: EntryExitAnimationFunction = () => {
  "worklet";
  return {
    initialValues: {
      opacity: 0,
      transform: [{ translateY: MENU_DISTANCE }],
    },
    animations: {
      opacity: withTiming(1, { duration: MENU_MS, easing: MENU_EASING }),
      transform: [
        {
          translateY: withTiming(0, { duration: MENU_MS, easing: MENU_EASING }),
        },
      ],
    },
  };
};

const menuExit: EntryExitAnimationFunction = () => {
  "worklet";
  return {
    initialValues: {
      opacity: 1,
      transform: [{ translateY: 0 }],
    },
    animations: {
      opacity: withTiming(0, { duration: MENU_MS, easing: MENU_EASING }),
      transform: [
        {
          translateY: withTiming(MENU_DISTANCE, {
            duration: MENU_MS,
            easing: MENU_EASING,
          }),
        },
      ],
    },
  };
};

const commandDescription = (command: AskAiCommand) =>
  command.toolName === "retrieve_notes"
    ? askAiCommandRetrieveDescription()
    : askAiCommandCreateNoteDescription();

export const AskAiSlashMenu = ({
  commands,
  onSelect,
}: {
  commands: AskAiCommand[];
  onSelect: (command: AskAiCommand) => void;
}) => {
  const { colorScheme } = useColorScheme();
  const backgroundColor = hsl("footer", colorScheme);
  const labelColor = hsl("muted-foreground", colorScheme);

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: "absolute",
        left: 12,
        right: 12,
        bottom: "100%",
        marginBottom: 8,
        zIndex: 30,
        elevation: 20,
      }}
    >
      <Animated.View
        entering={menuEnter}
        exiting={menuExit}
        style={{
          backgroundColor,
          borderRadius: 16,
          overflow: "hidden",
          paddingTop: 10,
          paddingBottom: 6,
          shadowColor: "#000",
          shadowOpacity: 0.18,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 6 },
        }}
      >
        <Typography
          variant="span"
          pointerEvents="none"
          style={{
            paddingHorizontal: 16,
            paddingBottom: 6,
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
        {commands.map((command) => (
          <Pressable
            key={command.token}
            onPressIn={() => {
              onSelect(command);
            }}
            accessibilityRole="button"
            accessibilityLabel={commandTokenLabel(command.token)}
            accessibilityHint={commandDescription(command)}
            style={{
              paddingHorizontal: 16,
              paddingVertical: 12,
            }}
          >
            <Typography
              variant="span"
              style={{
                color: hsl("foreground", colorScheme),
                fontSize: 16,
                lineHeight: 20,
                includeFontPadding: false,
                fontFamily: "QuicksandBold",
              }}
            >
              {commandTokenLabel(command.token)}
            </Typography>
            <Typography
              variant="span"
              style={{
                marginTop: 3,
                color: labelColor,
                fontSize: 12,
                lineHeight: 16,
                includeFontPadding: false,
              }}
            >
              {commandDescription(command)}
            </Typography>
          </Pressable>
        ))}
      </Animated.View>
    </View>
  );
};
