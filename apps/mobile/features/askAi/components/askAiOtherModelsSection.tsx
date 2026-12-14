import React from "react";
import { View } from "react-native";
import { Typography } from "@/components/ui/typography";
import { SettingsSheetRow } from "@/features/settings/components/settingsSheetRow";
import { useAskAiEngineSheets } from "../hooks/useAskAiEngineSheets";
import {
  askAiOtherModelDecisionLabel,
  askAiOtherModelEmbeddingsLabel,
  askAiOtherModelSpeechToTextLabel,
  askAiOtherModelToolsDispatcherLabel,
  askAiOtherModelsSectionLabel,
} from "../labels/askAiLabels";
import { hsl } from "@/utils/hsl";
import { useColorScheme } from "@/lib/useColorScheme";

/** Call from the non-portaled parent so llama/whisper hooks stay inside their providers. */
export function useAskAiOtherModelsSection() {
  const { colorScheme } = useColorScheme();
  const { decision, tools, whisper, embeddings } = useAskAiEngineSheets();

  return (
    <View
      className="mt-4 pt-4"
      style={{
        borderTopWidth: 1,
        borderTopColor: hsl("border", colorScheme),
      }}
    >
      <Typography
        variant="span"
        style={{
          paddingHorizontal: 8,
          paddingBottom: 8,
          color: hsl("muted-foreground", colorScheme),
          fontSize: 12,
          lineHeight: 16,
          fontFamily: "QuicksandBold",
        }}
      >
        {askAiOtherModelsSectionLabel()}
      </Typography>

      <SettingsSheetRow
        label={askAiOtherModelDecisionLabel()}
        subtitle={decision.modelLabel}
        subtitleLoaded={decision.subtitleLoaded}
        status={decision.status}
        statusTone={decision.statusTone}
        sheetTitle={askAiOtherModelDecisionLabel()}
        surface="none"
        className="px-2"
      >
        {decision.content}
      </SettingsSheetRow>

      <SettingsSheetRow
        label={askAiOtherModelToolsDispatcherLabel()}
        subtitle={tools.modelLabel}
        subtitleLoaded={tools.subtitleLoaded}
        status={tools.status}
        statusTone={tools.statusTone}
        sheetTitle={askAiOtherModelToolsDispatcherLabel()}
        surface="none"
        className="px-2"
      >
        {tools.content}
      </SettingsSheetRow>

      <SettingsSheetRow
        label={askAiOtherModelSpeechToTextLabel()}
        subtitle={whisper.modelLabel}
        subtitleLoaded={whisper.subtitleLoaded}
        status={whisper.status}
        statusTone={whisper.statusTone}
        sheetTitle={askAiOtherModelSpeechToTextLabel()}
        surface="none"
        className="px-2"
      >
        {whisper.content}
      </SettingsSheetRow>

      <SettingsSheetRow
        label={askAiOtherModelEmbeddingsLabel()}
        subtitle={embeddings.modelLabel}
        subtitleLoaded={embeddings.subtitleLoaded}
        status={embeddings.status}
        statusTone={embeddings.statusTone}
        sheetTitle={askAiOtherModelEmbeddingsLabel()}
        surface="none"
        className="px-2"
        borderBottom={false}
      >
        {embeddings.content}
      </SettingsSheetRow>
    </View>
  );
}
