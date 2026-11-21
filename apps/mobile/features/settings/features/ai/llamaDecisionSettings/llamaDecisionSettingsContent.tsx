import React from "react";
import { View, ActivityIndicator } from "react-native";
import { Typography } from "@/components/ui/typography";
import { hsl } from "@/utils/hsl";
import { Button } from "@/components/ui";
import { AiInitModePicker } from "@/features/aiManager";
import { DECISION_MODELS } from "@/features/llama/data/models/decision/decisionModels";
import { useColorScheme } from "@/lib/useColorScheme";
import {
  SettingsAiActiveContextLabel,
  SettingsAiAvailableModelsHeading,
  SettingsAiEngineStatusHeading,
  SettingsDecisionEngineDescription,
  settingsAiIdleStatus,
  settingsAiModelCloudDownloadLabel,
  settingsAiModelDelete,
  settingsAiModelDownload,
  settingsAiModelDownloading,
  settingsAiModelLoad,
  settingsAiModelLoaded,
  settingsAiModelLocalLabel,
  settingsAiUnloadFromRam,
} from "@/features/settings/features/ai/labels/settingsAiLabels";

export type LlamaDecisionSettingsContentProps = {
  currentModelId: string | null;
  isDownloading: boolean;
  activeDownloadModelId: string | null;
  isInitializingDecision: boolean;
  downloadProgress: Record<string, number>;
  downloadedModels: Record<string, unknown>;
  onInitialize: (modelKey: keyof typeof DECISION_MODELS) => void;
  onRelease: () => void;
  onDelete: (modelKey: string) => void;
};

export function LlamaDecisionSettingsContent({
  currentModelId,
  isDownloading,
  activeDownloadModelId,
  isInitializingDecision,
  downloadProgress,
  downloadedModels,
  onInitialize,
  onRelease,
  onDelete,
}: LlamaDecisionSettingsContentProps) {
  const { colorScheme } = useColorScheme();
  const divider = {
    borderBottomWidth: 1,
    borderBottomColor: hsl("border", colorScheme),
  };
  const modelEntries = Object.entries(DECISION_MODELS);
  const hasDownloadedModel = Object.values(downloadedModels).some(Boolean);

  return (
    <View className="py-2">
      <View className="pb-4" style={divider}>
        <Typography padding>
          <SettingsDecisionEngineDescription />
        </Typography>
      </View>

      <AiInitModePicker engine="llamaDecision" enabled={hasDownloadedModel} />

      <View className="py-4" style={divider}>
        <Typography
          variant="h4"
          padding
          style={{ color: hsl("muted-foreground", colorScheme) }}
        >
          <SettingsAiEngineStatusHeading />
        </Typography>
        <View className="py-2 flex-row items-center">
          <View className="flex-1">
            <Typography
              variant="h4"
              style={{
                fontSize: 12,
                color: hsl("muted-foreground", colorScheme),
              }}
            >
              <SettingsAiActiveContextLabel />
            </Typography>
            <Typography variant="h3" padding>
              {currentModelId
                ? currentModelId.replace(/_/g, " ")
                : settingsAiIdleStatus()}
            </Typography>
          </View>
          {isInitializingDecision ? (
            <ActivityIndicator color={hsl("foreground", colorScheme)} />
          ) : currentModelId ? (
            <Button onPress={onRelease} variant="destructive" size="sm">
              <Typography>{settingsAiUnloadFromRam()}</Typography>
            </Button>
          ) : null}
        </View>
      </View>

      <View className="pt-4">
        <Typography
          variant="h4"
          padding
          style={{ color: hsl("muted-foreground", colorScheme) }}
        >
          <SettingsAiAvailableModelsHeading />
        </Typography>
        <View className="flex-col">
          {modelEntries.map(([key, model], index) => {
            const isDownloaded = !!downloadedModels[key];
            const isActive = currentModelId === key;
            const progress = downloadProgress[key] || 0;
            const downloadingThis =
              isDownloading && activeDownloadModelId === key;
            const isLast = index === modelEntries.length - 1;

            return (
              <View
                key={key}
                className="py-3 flex-row items-center"
                style={[
                  !isLast ? divider : null,
                  { opacity: isActive ? 1 : 0.55 },
                ]}
              >
                <View className="flex-1">
                  <Typography variant="h4" padding>
                    {model.name}
                  </Typography>
                  <Typography variant="small" className="text-muted-foreground">
                    {isDownloaded
                      ? settingsAiModelLocalLabel(model.size)
                      : settingsAiModelCloudDownloadLabel(model.size)}
                  </Typography>
                </View>

                <View className="flex-row items-center gap-2">
                  {isDownloaded && !isActive && !isInitializingDecision && (
                    <Button
                      onPress={() => onDelete(key)}
                      variant="ghost"
                      size="sm"
                    >
                      <Typography
                        style={{ color: hsl("muted-foreground", colorScheme) }}
                      >
                        {settingsAiModelDelete()}
                      </Typography>
                    </Button>
                  )}

                  <Button
                    onPress={() =>
                      onInitialize(key as keyof typeof DECISION_MODELS)
                    }
                    disabled={
                      isDownloading || isInitializingDecision || isActive
                    }
                    variant={isActive ? "outline" : "default"}
                    size="sm"
                    style={
                      isActive
                        ? {
                            backgroundColor: "transparent",
                            borderColor: hsl("border", colorScheme),
                          }
                        : {
                            backgroundColor: hsl("primary", colorScheme),
                            borderColor: hsl("primary", colorScheme),
                          }
                    }
                  >
                    {downloadingThis ? (
                      <Typography
                        style={{
                          color: hsl("primary-foreground", colorScheme),
                        }}
                      >
                        {progress > 0 && progress < 100
                          ? `${progress.toFixed(0)}%`
                          : settingsAiModelDownloading()}
                      </Typography>
                    ) : (
                      <Typography
                        style={{
                          color: isActive
                            ? hsl("muted-foreground", colorScheme)
                            : hsl("primary-foreground", colorScheme),
                        }}
                      >
                        {isDownloaded
                          ? isActive
                            ? settingsAiModelLoaded()
                            : settingsAiModelLoad()
                          : settingsAiModelDownload()}
                      </Typography>
                    )}
                  </Button>
                </View>
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
}
