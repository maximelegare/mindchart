import React from "react";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon } from "@/components/ui/icons/icon";
import { LAYOUT_SIZES } from "@/components/layout/constants";
import { useTabChromeStore } from "@/components/layout/tabs/tabChromeStore";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";
import { useAskAiRecording } from "../context/askAiRecordingContext";
import { AskAiAudioPlayer } from "../audio/askAiAudioPlayer";
import { AskAiAudioTimer } from "../audio/askAiAudioTimer";
import { RecordingDot } from "./askAiRecorderBar";
import { askAiExpandAccessibilityLabel } from "../labels/askAiLabels";

const SIDE_GUTTER = 4;
const EXPAND_SIZE = 36;

export const AskAiMiniRecorder = ({ onExpand }: { onExpand: () => void }) => {
  const insets = useSafeAreaInsets();
  const chromeHidden = useTabChromeStore((state) => state.hidden);
  const { colorScheme } = useColorScheme();
  const {
    fileURI,
    clipSeconds,
    isPlaying,
    isRecording,
    positionSeconds,
    play,
    stopPlaying,
  } = useAskAiRecording();
  const cardColor = hsl("footer", colorScheme);
  const cardBorder = hsl("border", colorScheme);
  const iconColor = "#FFFFFF";
  const bottom = chromeHidden
    ? insets.bottom
    : insets.bottom + LAYOUT_SIZES.TAB_BAR_HEIGHT;

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: "absolute",
        left: SIDE_GUTTER,
        right: SIDE_GUTTER,
        bottom,
      }}
    >
      <View
        className="flex-row items-center"
        style={{
          height: LAYOUT_SIZES.TAB_BAR_HEIGHT,
          paddingHorizontal: 12,
          backgroundColor: cardColor,
          borderColor: cardBorder,
          borderWidth: 1,
          borderRadius: 16,
        }}
      >
        {isRecording || !fileURI ? (
          <RecordingDot />
        ) : (
          <AskAiAudioPlayer
            fileURI={fileURI}
            isPlaying={isPlaying}
            onPlay={play}
            onStop={stopPlaying}
          />
        )}
        <View className="ml-2 min-w-0 flex-1">
          <AskAiAudioTimer
            seconds={isPlaying ? positionSeconds : clipSeconds}
            className="text-left"
          />
        </View>
        <Pressable
          onPress={onExpand}
          accessibilityRole="button"
          accessibilityLabel={askAiExpandAccessibilityLabel()}
          className="items-center justify-center"
          style={{ width: EXPAND_SIZE, height: EXPAND_SIZE }}
        >
          <Icon name="expand" size={18} hslColor={iconColor} />
        </Pressable>
      </View>
    </View>
  );
};
