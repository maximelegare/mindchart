import { Alert } from "react-native";
import { useAudioRecorder, RecordingConfig } from "@siteed/expo-audio-studio";
import { usePermissions } from "./usePermissions";
import { useCallback, useRef, useState } from "react";
import { normalizePath } from "@/utils/path";

/**
 * Android: default `keepAwake: true` starts AudioRecordingService, but with
 * `showNotification: false` the library never calls stopService on stop — the
 * service stays alive. The next recording calls startForegroundService again;
 * only onStartCommand runs (not onCreate), so startForeground() is not invoked
 * and the OS throws ForegroundServiceDidNotStartInTimeException.
 * Foreground + notification is for background recording; in-app capture does not need it.
 */
const recordingBaseConfig = {
  keepAwake: false,
  showNotification: false,
} as const;

export const useExpoAudioRecorder = () => {
  const { requestRecordingPermission } = usePermissions();

  const {
    startRecording: start,
    stopRecording: stop,
    pauseRecording: pause,
    resumeRecording: resume,
    isRecording,
    isPaused,
    durationMs,
    compression,
  } = useAudioRecorder();

  const isRecordingRef = useRef(isRecording);
  isRecordingRef.current = isRecording;
  const isPausedRef = useRef(isPaused);
  isPausedRef.current = isPaused;
  const isActiveRef = useRef(isRecording || isPaused);
  isActiveRef.current = isRecording || isPaused;

  const queueRef = useRef<Promise<unknown>>(Promise.resolve());
  const [isRecorderBusy, setIsRecorderBusy] = useState(false);
  const [recordingUri, setRecordingUri] = useState<string | null>(null);

  const runSerialized = useCallback(<T>(fn: () => Promise<T>): Promise<T> => {
    const next = queueRef.current.then(() => fn());
    queueRef.current = next.then(
      () => undefined,
      () => undefined
    );
    return next;
  }, []);

  const startRecording = useCallback(async () => {
    return runSerialized(async () => {
      setIsRecorderBusy(true);
      try {
        if (isActiveRef.current) {
          return false;
        }

        const recordingPermission = await requestRecordingPermission();

        if (!recordingPermission) {
          Alert.alert(
            "Permission denied",
            "Microphone access is required to record audio."
          );
          return false;
        }

        if (isActiveRef.current) {
          return false;
        }

        const recordingConfig: RecordingConfig = {
          ...recordingBaseConfig,
          filename: `whisper_recording_${Date.now()}.wav`,
          sampleRate: 16000,
          channels: 1,
          encoding: "pcm_16bit",
          interval: 100,
        };

        const result = await start(recordingConfig);
        setRecordingUri(normalizePath(result.fileUri));
        console.log("Recording started with WAV/PCM settings");
        return true;
      } catch (error) {
        console.error("Failed to start recording:", error);
        return false;
      } finally {
        setIsRecorderBusy(false);
      }
    });
  }, [runSerialized, requestRecordingPermission, start]);

  const stopRecording = useCallback(async () => {
    return runSerialized(async () => {
      setIsRecorderBusy(true);
      try {
        if (!isActiveRef.current) {
          return null;
        }

        try {
          const result = await stop();
          setRecordingUri(null);
          return result.fileUri;
        } catch (error) {
          console.error("Failed to stop recording:", error);
          setRecordingUri(null);
          return null;
        }
      } finally {
        setIsRecorderBusy(false);
      }
    });
  }, [runSerialized, stop]);

  const pauseRecording = useCallback(async () => {
    return runSerialized(async () => {
      if (!isRecordingRef.current || isPausedRef.current) return;
      try {
        await pause();
      } catch (error) {
        console.error("Failed to pause recording:", error);
      }
    });
  }, [pause, runSerialized]);

  const resumeRecording = useCallback(async () => {
    return runSerialized(async () => {
      if (!isPausedRef.current) return;
      try {
        await resume();
      } catch (error) {
        console.error("Failed to resume recording:", error);
      }
    });
  }, [resume, runSerialized]);

  return {
    startRecording,
    stopRecording,
    pauseRecording,
    resumeRecording,
    isRecording,
    isPaused,
    durationMs,
    recordingUri,
    isRecorderBusy,
    metering: compression?.size ?? 0,
  };
};
