import React from "react";
import { View } from "react-native";
import { AudioFeature } from "@/features/notes/noteCreation/features/audio/views/index";
import { useNoteCreationStore } from "@/features/notes/noteCreation/context/noteCreationContext";
import { useFileSystem } from "@/hooks/useFileSystem";
import { useCanUseAiEngine } from "@/features/aiManager";
import { AiModelRequired } from "@/features/notes/noteCreation/features/floatingButton/components/aiModelRequired";

const recorderRequiredMessage = (
  whisperReady: boolean,
  llamaReady: boolean
) => {
  if (!whisperReady && !llamaReady) {
    return "Download or enable Whisper and Llama Chat in Settings to use the recorder.";
  }
  if (!whisperReady) {
    return "Download or enable Whisper in Settings to use the recorder.";
  }
  return "Download or enable Llama Chat in Settings to generate a note.";
};

export const RecorderView = () => {
  const fileURI = useNoteCreationStore((state) => state.fileURI);
  const setFileURI = useNoteCreationStore((state) => state.setFileURI);
  const resetInputs = useNoteCreationStore((state) => state.resetInputs);
  const { deleteFile } = useFileSystem();
  const canUseWhisper = useCanUseAiEngine("whisper");
  const canUseLlamaChat = useCanUseAiEngine("llamaChat");

  const handleGenerateSuccess = () => {
    if (fileURI) {
      deleteFile(fileURI);
    }
    resetInputs();
  };

  if (!canUseWhisper) {
    return (
      <AiModelRequired
        message={recorderRequiredMessage(canUseWhisper, canUseLlamaChat)}
      />
    );
  }

  return (
    <View className="min-h-0 w-full flex-1 p-2">
      <AudioFeature
        onFileURIChange={setFileURI}
        fileURI={fileURI}
        compact
        onGenerateSuccess={handleGenerateSuccess}
      />
    </View>
  );
};
