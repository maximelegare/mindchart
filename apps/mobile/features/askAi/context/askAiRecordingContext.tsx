import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useFileSystem } from "@/hooks/useFileSystem";
import { normalizePath } from "@/utils/path";
import { useAskAiAudioPlayer } from "../audio/useAskAiAudioPlayer";
import { useAskAiAudioRecorder } from "../audio/useAskAiAudioRecorder";
import type { AskAiCommand } from "../data/askAiCommands";

type AskAiRecordingContextValue = {
  fileURI: string | null;
  clipSeconds: number;
  isRecording: boolean;
  isPlaying: boolean;
  isRecorderBusy: boolean;
  durationMs: number;
  durationMillis: number;
  positionSeconds: number;
  recorderActive: boolean;
  voiceCommand: AskAiCommand | null;
  startRecording: (command?: AskAiCommand | null) => Promise<void>;
  stopRecording: () => Promise<string | null>;
  restartRecording: () => Promise<void>;
  discardRecording: () => Promise<void>;
  takeRecording: () => Promise<string | null>;
  sendNonce: number;
  queueSend: () => void;
  play: () => void;
  stopPlaying: () => void;
  seekTo: (value: number) => void;
};

const AskAiRecordingContext = createContext<AskAiRecordingContextValue | null>(
  null
);

export const AskAiRecordingProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const { deleteFile } = useFileSystem();
  const {
    startRecording: start,
    stopRecording: stop,
    isRecording,
    durationMs,
    isRecorderBusy,
  } = useAskAiAudioRecorder();
  const [fileURI, setFileURI] = useState<string | null>(null);
  const [clipSeconds, setClipSeconds] = useState(0);
  const [voiceCommand, setVoiceCommand] = useState<AskAiCommand | null>(null);
  const pendingPlay = useRef(false);
  const [sendNonce, setSendNonce] = useState(0);
  const {
    isPlaying,
    startPlaying,
    stopPlaying,
    durationMillis,
    positionSeconds,
    seekTo,
  } = useAskAiAudioPlayer({ uri: fileURI });

  useEffect(() => {
    if (isRecording && durationMs > 0) {
      setClipSeconds(durationMs / 1000);
    }
  }, [durationMs, isRecording]);

  useEffect(() => {
    if (!pendingPlay.current || !fileURI) return;
    pendingPlay.current = false;
    startPlaying();
  }, [fileURI, startPlaying]);

  const startRecording = useCallback(
    async (command?: AskAiCommand | null) => {
      stopPlaying();
      if (fileURI) {
        await deleteFile(fileURI);
        setFileURI(null);
      }
      setClipSeconds(0);
      setVoiceCommand(command ?? null);
      await start();
    },
    [deleteFile, fileURI, start, stopPlaying]
  );

  const stopRecording = useCallback(async () => {
    stopPlaying();
    setClipSeconds(durationMs / 1000);
    const uri = normalizePath(await stop());
    setFileURI(uri);
    return uri;
  }, [durationMs, stop, stopPlaying]);

  const restartRecording = useCallback(async () => {
    stopPlaying();
    if (isRecording) {
      const uri = normalizePath(await stop());
      if (uri) await deleteFile(uri);
    } else if (fileURI) {
      await deleteFile(fileURI);
    }
    setFileURI(null);
    setClipSeconds(0);
    await start();
  }, [deleteFile, fileURI, isRecording, start, stop, stopPlaying]);

  const discardRecording = useCallback(async () => {
    stopPlaying();
    if (isRecording) {
      const uri = normalizePath(await stop());
      if (uri) await deleteFile(uri);
    } else if (fileURI) {
      await deleteFile(fileURI);
    }
    setFileURI(null);
    setClipSeconds(0);
    setVoiceCommand(null);
  }, [deleteFile, fileURI, isRecording, stop, stopPlaying]);

  const takeRecording = useCallback(async () => {
    stopPlaying();
    let uri = fileURI;
    if (isRecording) {
      setClipSeconds(durationMs / 1000);
      uri = normalizePath(await stop());
    }
    setFileURI(null);
    setClipSeconds(0);
    return uri;
  }, [durationMs, fileURI, isRecording, stop, stopPlaying]);

  const queueSend = useCallback(() => {
    setSendNonce((value) => value + 1);
  }, []);

  const play = useCallback(() => {
    if (isPlaying) {
      stopPlaying();
      return;
    }
    if (isRecording) {
      pendingPlay.current = true;
      void stopRecording();
      return;
    }
    if (fileURI) startPlaying();
  }, [
    fileURI,
    isPlaying,
    isRecording,
    startPlaying,
    stopPlaying,
    stopRecording,
  ]);

  const value = useMemo<AskAiRecordingContextValue>(
    () => ({
      fileURI,
      clipSeconds,
      isRecording,
      isPlaying,
      isRecorderBusy,
      durationMs,
      durationMillis,
      positionSeconds,
      recorderActive: isRecording || Boolean(fileURI),
      voiceCommand,
      startRecording,
      stopRecording,
      restartRecording,
      discardRecording,
      takeRecording,
      sendNonce,
      queueSend,
      play,
      stopPlaying,
      seekTo,
    }),
    [
      clipSeconds,
      discardRecording,
      queueSend,
      sendNonce,
      takeRecording,
      durationMillis,
      durationMs,
      fileURI,
      isPlaying,
      isRecorderBusy,
      isRecording,
      play,
      positionSeconds,
      restartRecording,
      seekTo,
      startRecording,
      stopPlaying,
      stopRecording,
      voiceCommand,
    ]
  );

  return (
    <AskAiRecordingContext.Provider value={value}>
      {children}
    </AskAiRecordingContext.Provider>
  );
};

export const useAskAiRecording = () => {
  const value = useContext(AskAiRecordingContext);
  if (!value) {
    throw new Error(
      "useAskAiRecording must be used within AskAiRecordingProvider"
    );
  }
  return value;
};
