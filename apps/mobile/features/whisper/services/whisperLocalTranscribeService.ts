import { useWhisper } from "../hooks/useWhisperModels";

export const whisperLocalTranscribeService = async (audioUri: string) => {
  const { transcribe } = useWhisper();
  try {
    if (!audioUri) {
      throw new Error("Audio URI is required");
    }

    const transcript = await transcribe(audioUri);

    return transcript;
  } catch (error) {
    console.error(error);
    throw new Error("Failed to transcribe audio");
  }
};
