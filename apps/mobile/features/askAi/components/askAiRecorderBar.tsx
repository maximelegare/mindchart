import React, { useEffect, useState } from "react";
import { Pressable, View } from "react-native";
import Animated, {
  Easing,
  cancelAnimation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { Icon } from "@/components/ui/icons/icon";
import { LAYOUT_SIZES } from "@/components/layout/constants";
import { useModal } from "@/components/ui/modal/modal";
import { Typography } from "@/components/ui/typography";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";
import { X } from "@/lib/icons/Times";
import { AskAiAudioPlayer } from "../audio/askAiAudioPlayer";
import { AskAiAudioProgressBar } from "../audio/askAiAudioProgressBar";
import { AskAiAudioTimer } from "../audio/askAiAudioTimer";
import {
  askAiQuitRecordingAccessibilityLabel,
  askAiRestartRecordingAccessibilityLabel,
  askAiRestartRecordingLabel,
  askAiSendAccessibilityLabel,
  askAiStopRecordingAccessibilityLabel,
} from "../labels/askAiLabels";

export const ASK_AI_RECORDER_BODY_HEIGHT = 120;
const SIDE_SIZE = 44;
const PAUSE_HEIGHT = 44;
const SLIDE_DISTANCE = 18;
const ANIMATION_MS = 240;
const CENTER_SWAP_MS = 220;
const BLINK_MS = 700;
const PLAY_SLOT = 32;
const CENTER_FILL = {
  position: "absolute" as const,
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
};

export const RecordingDot = () => {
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
      style={{ width: PLAY_SLOT, height: PLAY_SLOT }}
    >
      <Animated.View
        style={[
          {
            width: 12,
            height: 12,
            borderRadius: 6,
            backgroundColor: "#E5484D",
          },
          style,
        ]}
      />
    </View>
  );
};

export const AskAiRecorderBar = ({
  open,
  fileURI,
  isRecording,
  isPlaying,
  isTransitioning,
  disabled,
  bottomInset,
  anchorBottom,
  positionSeconds,
  durationMillis,
  timerSeconds,
  onHidden,
  onStartRecording,
  onStopRecording,
  onPlay,
  onStopPlaying,
  onSeek,
  onDelete,
  onSend,
}: {
  open: boolean;
  fileURI: string | null;
  isRecording: boolean;
  isPlaying: boolean;
  isTransitioning?: boolean;
  disabled?: boolean;
  bottomInset: number;
  anchorBottom: number;
  positionSeconds: number;
  durationMillis: number;
  timerSeconds: number;
  onHidden: () => void;
  onStartRecording: () => Promise<void>;
  onStopRecording: () => Promise<void>;
  onPlay: () => void;
  onStopPlaying: () => void;
  onSeek: (value: number) => void;
  onDelete: () => void;
  onSend: () => void;
}) => {
  const { colorScheme } = useColorScheme();
  const { openModal, closeModal } = useModal();
  const recorderBg = hsl("footer", colorScheme);
  const accentGreen = hsl("primary", colorScheme);
  const pauseColor = hsl("muted", colorScheme);
  const glyphColor = "#FFFFFF";
  const quitColor = hsl("foreground-errors", colorScheme);
  const sendDisabled = disabled || (!fileURI && !isRecording);
  const pauseDisabled = disabled || !!isTransitioning;
  const progress = useSharedValue(0);
  const centerMode = useSharedValue(isRecording ? 1 : 0);
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    centerMode.value = withTiming(isRecording ? 1 : 0, {
      duration: CENTER_SWAP_MS,
      easing: Easing.inOut(Easing.cubic),
    });
  }, [centerMode, isRecording]);

  const stopStyle = useAnimatedStyle(() => ({
    opacity: centerMode.value,
    transform: [{ scale: interpolate(centerMode.value, [0, 1], [0.82, 1]) }],
  }));

  const restartStyle = useAnimatedStyle(() => ({
    opacity: 1 - centerMode.value,
    transform: [
      { scale: interpolate(centerMode.value, [0, 1], [1, 0.92]) },
      { translateX: interpolate(centerMode.value, [0, 1], [0, 8]) },
    ],
  }));

  useEffect(() => {
    if (open) {
      progress.value = withTiming(
        1,
        { duration: ANIMATION_MS, easing: Easing.out(Easing.cubic) },
        (finished) => {
          if (finished) runOnJS(setSettled)(true);
        }
      );
      return;
    }
    setSettled(false);
    progress.value = withTiming(
      0,
      { duration: ANIMATION_MS, easing: Easing.out(Easing.cubic) },
      (finished) => {
        if (finished) runOnJS(onHidden)();
      }
    );
  }, [onHidden, open, progress]);

  const animatedStyle = useAnimatedStyle(() =>
    settled
      ? { opacity: 1 }
      : {
          opacity: progress.value,
          transform: [{ translateY: (1 - progress.value) * SLIDE_DISTANCE }],
        }
  );

  const barLayout = {
    position: "absolute" as const,
    right: 0,
    bottom: anchorBottom,
    left: 0,
    zIndex: 4,
    elevation: 12,
    height: ASK_AI_RECORDER_BODY_HEIGHT + bottomInset,
    backgroundColor: recorderBg,
    borderTopLeftRadius: LAYOUT_SIZES.TAB_TOP_RADIUS,
    borderTopRightRadius: LAYOUT_SIZES.TAB_TOP_RADIUS,
    overflow: "hidden" as const,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: bottomInset,
    justifyContent: "space-between" as const,
  };

  const content = (
    <>
      <View className="flex-row items-center">
        {isRecording || !fileURI ? (
          <RecordingDot />
        ) : (
          <AskAiAudioPlayer
            fileURI={fileURI}
            isPlaying={isPlaying}
            onPlay={onPlay}
            onStop={onStopPlaying}
          />
        )}
        <View className="mx-2 min-w-0 flex-1" collapsable={false}>
          <AskAiAudioProgressBar
            fileURI={fileURI}
            isRecording={isRecording}
            durationMillis={durationMillis}
            positionSeconds={positionSeconds}
            seekTo={onSeek}
            minimumTrackTintColor={accentGreen}
            maximumTrackTintColor="#FFFFFF"
            thumbTintColor={accentGreen}
          />
        </View>
        <AskAiAudioTimer
          seconds={timerSeconds}
          className="min-w-[56px] text-right"
        />
      </View>
      <View className="flex-row items-center">
        <Pressable
          onPress={() => {
            openModal({
              modalName: "DISCARD_ASK_AI_RECORDING",
              onConfirm: () => {
                closeModal();
                onDelete();
              },
            });
          }}
          accessibilityRole="button"
          accessibilityLabel={askAiQuitRecordingAccessibilityLabel()}
          className="items-center justify-center"
          style={{
            width: SIDE_SIZE,
            height: SIDE_SIZE,
            borderRadius: SIDE_SIZE / 2,
            backgroundColor: quitColor,
          }}
        >
          <X size={22} color={glyphColor} />
        </Pressable>
        <Pressable
          onPress={() => {
            if (pauseDisabled) return;
            if (isRecording) void onStopRecording();
            else void onStartRecording();
          }}
          disabled={pauseDisabled}
          accessibilityRole="button"
          accessibilityLabel={
            isRecording
              ? askAiStopRecordingAccessibilityLabel()
              : askAiRestartRecordingAccessibilityLabel()
          }
          className="mx-3 flex-1"
          style={{
            height: PAUSE_HEIGHT,
            borderRadius: PAUSE_HEIGHT / 2,
            backgroundColor: pauseColor,
            opacity: pauseDisabled ? 0.45 : 1,
            overflow: "hidden",
          }}
        >
          <Animated.View
            pointerEvents="none"
            style={[
              CENTER_FILL,
              { alignItems: "center", justifyContent: "center" },
              stopStyle,
            ]}
          >
            <Icon name="square" size={20} color="primary-foreground" />
          </Animated.View>
          <Animated.View
            pointerEvents="none"
            style={[
              CENTER_FILL,
              {
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
              },
              restartStyle,
            ]}
          >
            <Icon name="rotate-cw" size={20} color="primary-foreground" />
            <Typography
              variant="h5"
              className="text-primary-foreground"
              style={{ includeFontPadding: false }}
            >
              {askAiRestartRecordingLabel()}
            </Typography>
          </Animated.View>
        </Pressable>
        <Pressable
          onPress={onSend}
          disabled={sendDisabled}
          accessibilityRole="button"
          accessibilityLabel={askAiSendAccessibilityLabel()}
          className="items-center justify-center"
          style={{
            width: SIDE_SIZE,
            height: SIDE_SIZE,
            borderRadius: SIDE_SIZE / 2,
            backgroundColor: accentGreen,
            opacity: sendDisabled ? 0.45 : 1,
          }}
        >
          <Icon name="send" size={18} color="primary-foreground" />
        </Pressable>
      </View>
    </>
  );

  if (settled && open) {
    return <View style={barLayout}>{content}</View>;
  }

  return (
    <Animated.View
      pointerEvents={open ? "auto" : "none"}
      style={[barLayout, animatedStyle]}
    >
      {content}
    </Animated.View>
  );
};
