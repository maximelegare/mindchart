import React from "react";
import { View } from "react-native";
import { Typography } from "@/components/ui/typography";
import { hsl } from "@/utils/hsl";
import { Button } from "@/components/ui";
import { AiInitModePicker } from "@/features/aiManager";
import { EMBEDDINGS_MODELS } from "@/features/llama/data/models/embeddings/embeddingsModels";
import { useColorScheme } from "@/lib/useColorScheme";
import {
  SettingsAiAvailableModelsHeading,
  SettingsAiEngineStatusHeading,
  SettingsEmbeddingsEngineDescription,
  settingsAiModelCloudDownloadLabel,
  settingsAiModelDelete,
  settingsAiModelDownload,
  settingsAiModelDownloading,
  settingsAiModelLoad,
  settingsAiModelLoaded,
  settingsAiModelLocalLabel,
} from "@/features/settings/features/ai/labels/settingsAiLabels";
import { EngineDefaultModelStatus } from "../components/engineDefaultModelStatus";
import { EngineModelListRow } from "../components/engineModelListRow";

export type LlamaEmbeddingsSettingsContentProps = {
  currentModelId: string | null;
  defaultModelId: string;
  defaultModelLabel: React.ReactNode;
  isDownloading: boolean;
  activeDownloadModelId: string | null;
  isInitializingEmbedding: boolean;
  downloadProgress: Record<string, number>;
  downloadedModels: Record<string, unknown>;
  onInitialize: (modelKey: keyof typeof EMBEDDINGS_MODELS) => void;
  onSetDefault: (modelKey: keyof typeof EMBEDDINGS_MODELS) => void;
  onRelease: () => void;
  onDelete: (modelKey: string) => void;
};

export function LlamaEmbeddingsSettingsContent({
  currentModelId,
  defaultModelId,
  defaultModelLabel,
  isDownloading,
  activeDownloadModelId,
  isInitializingEmbedding,
  downloadProgress,
  downloadedModels,
  onInitialize,
  onSetDefault,
  onRelease,
  onDelete,
}: LlamaEmbeddingsSettingsContentProps) {
  const { colorScheme } = useColorScheme();
  const divider = {
    borderBottomWidth: 1,
    borderBottomColor: hsl("border", colorScheme),
  };
  const modelEntries = Object.entries(EMBEDDINGS_MODELS);
  const hasDownloadedModel = Object.keys(EMBEDDINGS_MODELS).some((key) =>
    Boolean(downloadedModels[key])
  );

  return (
    <View className="py-2">
      <View className="pb-4" style={divider}>
        <Typography padding>
          <SettingsEmbeddingsEngineDescription />
        </Typography>
      </View>

      <AiInitModePicker engine="embeddings" enabled={hasDownloadedModel} />

      <View className="py-4" style={divider}>
        <Typography
          variant="h4"
          padding
          style={{ color: hsl("muted-foreground", colorScheme) }}
        >
          <SettingsAiEngineStatusHeading />
        </Typography>
        <EngineDefaultModelStatus
          loadedLabel={
            currentModelId
              ? EMBEDDINGS_MODELS[
                  currentModelId as keyof typeof EMBEDDINGS_MODELS
                ]?.name || defaultModelLabel
              : null
          }
          isInitializing={isInitializingEmbedding}
          onUnload={onRelease}
          setupRequired={!hasDownloadedModel}
        />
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
              <EngineModelListRow
                key={key}
                name={model.name}
                sizeLabel={
                  isDownloaded
                    ? settingsAiModelLocalLabel(model.size)
                    : settingsAiModelCloudDownloadLabel(model.size)
                }
                isDownloaded={isDownloaded}
                isDefault={defaultModelId === key}
                isLoaded={isActive}
                isLast={isLast}
                divider={divider}
                onSelectDefault={() =>
                  onSetDefault(key as keyof typeof EMBEDDINGS_MODELS)
                }
              >
                {isDownloaded && !isActive && !isInitializingEmbedding && (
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
                    onInitialize(key as keyof typeof EMBEDDINGS_MODELS)
                  }
                  disabled={
                    isDownloading || isInitializingEmbedding || isActive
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
              </EngineModelListRow>
            );
          })}
        </View>
      </View>
    </View>
  );
}
