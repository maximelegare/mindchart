import { useEffect } from "react";
import { Pressable, View } from "react-native";
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icons/icon";
import { hsl } from "@/utils/hsl";

type PlayerProps = {
  fileURI: string | null;
  isPlaying: boolean;
  isRecording?: boolean;
  iconOnly?: boolean;
  onPlay: () => void;
  onStop: () => void;
};

const BLINK_MS = 700;

const RecordingDot = ({ size = 40 }: { size?: number }) => {
  const blink = useSharedValue(1);

  useEffect(() => {
    blink.value = withRepeat(
      withTiming(0.2, {
        duration: BLINK_MS,
        easing: Easing.inOut(Easing.ease),
      }),
      -1,
      true
    );
    return () => {
      cancelAnimation(blink);
    };
  }, [blink]);

  const style = useAnimatedStyle(() => ({
    opacity: blink.value,
  }));

  return (
    <View
      className="items-center justify-center"
      style={{ width: size, height: size }}
    >
      <Animated.View
        style={[
          {
            width: 12,
            height: 12,
            borderRadius: 6,
            backgroundColor: hsl("foreground-errors", "light"),
          },
          style,
        ]}
      />
    </View>
  );
};

export const Player = ({
  fileURI,
  isPlaying,
  isRecording = false,
  iconOnly = false,
  onPlay,
  onStop,
}: PlayerProps) => {
  const disabled = !fileURI;
  const handlePlay = () => {
    if (!isPlaying) {
      onPlay();
    } else {
      onStop();
    }
  };

  if (isRecording) {
    return <RecordingDot size={iconOnly ? 32 : 40} />;
  }

  if (iconOnly) {
    return (
      <Pressable
        onPress={handlePlay}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={isPlaying ? "Stop playback" : "Play recording"}
        hitSlop={8}
        className="items-center justify-center"
        style={{ width: 32, height: 32, opacity: disabled ? 0.4 : 1 }}
      >
        <Icon
          name={isPlaying ? "square" : "play"}
          size={18}
          hslColor="#FFFFFF"
        />
      </Pressable>
    );
  }

  return (
    <Button
      variant={disabled ? "outline" : "default"}
      cornerRadius="full"
      size="icon"
      onPress={handlePlay}
      disabled={disabled}
      accessibilityLabel={isPlaying ? "Stop playback" : "Play recording"}
      className="overflow-hidden"
    >
      <Icon
        name={isPlaying ? "square" : "play"}
        color={disabled ? "muted-foreground" : "primary-foreground"}
        size={18}
      />
    </Button>
  );
};
