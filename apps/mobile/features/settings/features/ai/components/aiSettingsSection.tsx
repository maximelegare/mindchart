import { useRouter } from "expo-router";
import { SettingsSection } from "@/features/settings/components/settingsSection";
import {
  SettingsAiSectionTitle,
  settingsAiRowDescription,
} from "@/features/settings/features/ai/labels/settingsAiLabels";
import { settingsStatusSetup } from "@/features/settings/settingsLabels";
import { useLlamaChat } from "@/features/llama/hooks/useLlamaChat";
import { CHAT_MODELS } from "@/features/llama/data/models/chat/chatModels";
import { hasDownloadedEngineModel } from "@/features/aiManager";

const CHAT_MODEL_IDS = Object.keys(CHAT_MODELS);

export function AiSettingsSection() {
  const { push } = useRouter();
  const llamaChat = useLlamaChat();
  const needsSetup = !hasDownloadedEngineModel(
    llamaChat.downloadedModels,
    CHAT_MODEL_IDS
  );

  return (
    <SettingsSection
      title={<SettingsAiSectionTitle />}
      icon="brain"
      description={settingsAiRowDescription()}
      value={needsSetup ? settingsStatusSetup() : undefined}
      statusTone={needsSetup ? "warning" : "success"}
      onPress={() => push("/settings/ai")}
    />
  );
}
