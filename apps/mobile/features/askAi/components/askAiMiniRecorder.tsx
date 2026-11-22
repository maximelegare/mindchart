import React from "react";
import { Pressable, View } from "react-native";
import { Icon } from "@/components/ui/icons/icon";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";
import { useAskAiRecording } from "../context/askAiRecordingContext";
import {
  askAiExpandAccessibilityLabel,
  askAiPlayRecordingAccessibilityLabel,
  askAiRestartRecordingAccessibilityLabel,
  askAiSendAccessibilityLabel,
  askAiStopPlaybackAccessibilityLabel,
} from "../labels/askAiLabels";

export const ASK_AI_MINI_WIDTH = 52;
export const ASK_AI_MINI_HEIGHT = 176;
const ACTION_SIZE = 44;

export const AskAiMiniRecorder = ({
  onExpand,
  onSend,
}: {
  onExpand: () => void;
  onSend: () => void;
}) => {
  const { colorScheme } = useColorScheme();
  const { isPlaying, isRecording, isRecorderBusy, play, restartRecording } =
    useAskAiRecording();
  const cardColor = hsl("background", "dark", 62);
  const sendColor = hsl("primary", colorScheme);
  const iconColor = "#FFFFFF";

  return (
    <View
      style={{
        width: ASK_AI_MINI_WIDTH,
        height: ASK_AI_MINI_HEIGHT,
        borderRadius: 16,
        overflow: "hidden",
        backgroundColor: cardColor,
      }}
    >
      <Pressable
        onPress={onExpand}
        accessibilityRole="button"
        accessibilityLabel={askAiExpandAccessibilityLabel()}
        className="items-center justify-center"
        style={{ height: ACTION_SIZE }}
      >
        <Icon name="expand" size={16} hslColor={iconColor} />
      </Pressable>
      <Pressable
        onPress={play}
        accessibilityRole="button"
        accessibilityLabel={
          isPlaying
            ? askAiStopPlaybackAccessibilityLabel()
            : askAiPlayRecordingAccessibilityLabel()
        }
        className="items-center justify-center"
        style={{ height: ACTION_SIZE }}
      >
        <Icon
          name={isPlaying ? "square" : "play"}
          size={16}
          hslColor={iconColor}
        />
      </Pressable>
      <Pressable
        onPress={() => {
          void restartRecording();
        }}
        disabled={isRecorderBusy}
        accessibilityRole="button"
        accessibilityLabel={askAiRestartRecordingAccessibilityLabel()}
        className="items-center justify-center"
        style={{ height: ACTION_SIZE, opacity: isRecorderBusy ? 0.45 : 1 }}
      >
        <Icon name="rotate-cw" size={16} hslColor={iconColor} />
      </Pressable>
      <Pressable
        onPress={onSend}
        accessibilityRole="button"
        accessibilityLabel={askAiSendAccessibilityLabel()}
        className="flex-1 items-center justify-center"
        style={{
          backgroundColor: sendColor,
          opacity: isRecording && isRecorderBusy ? 0.7 : 1,
        }}
      >
        <Icon name="send" size={16} color="primary-foreground" />
      </Pressable>
    </View>
  );
};
