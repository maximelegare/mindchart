import { View } from "react-native";
import Slider from "@react-native-community/slider";

export const AskAiAudioProgressBar = ({
  fileURI,
  positionSeconds,
  durationMillis,
  isRecording,
  seekTo,
  minimumTrackTintColor,
  maximumTrackTintColor,
  thumbTintColor,
}: {
  fileURI: string | null;
  positionSeconds: number;
  durationMillis: number;
  isRecording: boolean;
  seekTo: (value: number) => void;
  minimumTrackTintColor: string;
  maximumTrackTintColor: string;
  thumbTintColor: string;
}) => {
  return (
    <View className="w-full justify-center" style={{ overflow: "visible" }}>
      <Slider
        disabled={!fileURI}
        style={{ width: "100%", height: 40 }}
        minimumValue={0}
        maximumValue={isRecording ? 0 : durationMillis}
        value={positionSeconds}
        onSlidingComplete={seekTo}
        minimumTrackTintColor={minimumTrackTintColor}
        maximumTrackTintColor={maximumTrackTintColor}
        thumbTintColor={thumbTintColor}
      />
    </View>
  );
};
