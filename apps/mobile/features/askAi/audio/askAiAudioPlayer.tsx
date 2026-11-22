import { Pressable } from "react-native";
import { Icon } from "@/components/ui/icons/icon";
import {
  askAiPlayRecordingAccessibilityLabel,
  askAiStopPlaybackAccessibilityLabel,
} from "../labels/askAiLabels";

const PLAY_SLOT = 32;

export const AskAiAudioPlayer = ({
  fileURI,
  isPlaying,
  onPlay,
  onStop,
}: {
  fileURI: string | null;
  isPlaying: boolean;
  onPlay: () => void;
  onStop: () => void;
}) => {
  const disabled = !fileURI;

  return (
    <Pressable
      onPress={() => {
        if (isPlaying) onStop();
        else onPlay();
      }}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={
        isPlaying
          ? askAiStopPlaybackAccessibilityLabel()
          : askAiPlayRecordingAccessibilityLabel()
      }
      hitSlop={8}
      className="items-center justify-center"
      style={{
        width: PLAY_SLOT,
        height: PLAY_SLOT,
        opacity: disabled ? 0.4 : 1,
      }}
    >
      <Icon name={isPlaying ? "square" : "play"} size={18} hslColor="#FFFFFF" />
    </Pressable>
  );
};
