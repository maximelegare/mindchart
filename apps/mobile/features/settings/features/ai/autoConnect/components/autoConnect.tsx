import React from "react";
import { useAISettingsPreferences } from "@/features/settings/context/ai";
import { SwitchSetting } from "@/features/settings/components/switchSetting";

export const AutoConnectSettings = () => {
  const { autoConnect, setAutoConnect } = useAISettingsPreferences();

  return (
    <SwitchSetting
      title="Auto Connect"
      description="Automatically connect Whisper, Llama Chat, and the Decision engine when the app is launched if they are downloaded. Embeddings always connect automatically."
      checked={autoConnect}
      onCheckedChange={setAutoConnect}
      accessibilityLabel="Auto Connect"
    />
  );
};
