import { whisperLocalTranscribeService } from "@/features/whisper/services/whisperLocalTranscribeService";
import { AIProvider } from "@repo/constants";

type TranscribeServiceInput = {
  audioUri: string;
  provider: AIProvider;
};

export const transcribeService = async ({
  audioUri,
  provider,
}: TranscribeServiceInput) => {
  if (provider === "local") {
    return whisperLocalTranscribeService(audioUri);
  }
  if (provider === "cloud") {
    throw new Error("Cloud transcription is not implemented yet");
    // return openaiTranscribeService(audioUri);
  }
};
