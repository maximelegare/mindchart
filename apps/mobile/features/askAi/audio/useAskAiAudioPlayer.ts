import { useCallback, useEffect } from "react";
import { useAudioPlayer, useAudioPlayerStatus } from "expo-audio";

export const useAskAiAudioPlayer = ({ uri }: { uri: string | null }) => {
  const player = useAudioPlayer({ uri: uri ?? undefined });
  const { playing, currentTime, duration, didJustFinish } =
    useAudioPlayerStatus(player);
  const positionSeconds = currentTime ?? 0;

  useEffect(() => {
    if (didJustFinish) {
      player.seekTo(0);
      player.pause();
    }
  }, [didJustFinish, player]);

  const startPlaying = useCallback(() => {
    if (duration && currentTime >= duration) {
      player.seekTo(0);
    }
    player.play();
  }, [player, currentTime, duration]);

  const stopPlaying = useCallback(() => {
    player.pause();
  }, [player]);

  const seekTo = useCallback(
    (value: number) => {
      player.seekTo(value);
    },
    [player]
  );

  return {
    isPlaying: playing,
    positionSeconds,
    durationMillis: duration ?? 1,
    startPlaying,
    stopPlaying,
    seekTo,
  };
};
