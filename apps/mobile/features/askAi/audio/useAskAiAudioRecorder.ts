import { Alert } from "react-native";
import { useAudioRecorder, RecordingConfig } from "@siteed/expo-audio-studio";
import { useCallback, useRef, useState } from "react";
import { useAskAiAudioPermissions } from "./useAskAiAudioPermissions";

/** In-app capture only — keepAwake/notification would leak the Android recording service. */
const recordingBaseConfig = {
  keepAwake: false,
  showNotification: false,
} as const;

export const useAskAiAudioRecorder = () => {
  const { requestRecordingPermission } = useAskAiAudioPermissions();

  const {
    startRecording: start,
    stopRecording: stop,
    isRecording,
    durationMs,
  } = useAudioRecorder();

  const isRecordingRef = useRef(isRecording);
  isRecordingRef.current = isRecording;

  const queueRef = useRef<Promise<unknown>>(Promise.resolve());
  const [isRecorderBusy, setIsRecorderBusy] = useState(false);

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
        if (isRecordingRef.current) {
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

        if (isRecordingRef.current) {
          return false;
        }

        const recordingConfig: RecordingConfig = {
          ...recordingBaseConfig,
          filename: `ask_ai_recording_${Date.now()}.wav`,
          sampleRate: 16000,
          channels: 1,
          encoding: "pcm_16bit",
          interval: 100,
        };

        await start(recordingConfig);
        return true;
      } catch (error) {
        console.error("Failed to start Ask AI recording:", error);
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
        if (!isRecordingRef.current) {
          return null;
        }

        try {
          const result = await stop();
          return result.fileUri;
        } catch (error) {
          console.error("Failed to stop Ask AI recording:", error);
          return null;
        }
      } finally {
        setIsRecorderBusy(false);
      }
    });
  }, [runSerialized, stop]);

  return {
    startRecording,
    stopRecording,
    isRecording,
    durationMs,
    isRecorderBusy,
  };
};
