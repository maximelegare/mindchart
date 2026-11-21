import { Pressable, View } from "react-native";
import { useCallback } from "react";
import { useBottomSheetModal } from "@gorhom/bottom-sheet";

import { H4 } from "@/components/ui/typography";
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetHeader,
  BottomSheetOpenTrigger,
  BottomSheetView,
} from "@/components/primitives/bottomSheet/bottom-sheet.native";
import { Typography } from "@/components/ui/typography";
import ListItem from "@/components/ui/list-item";
import { Check } from "@/lib/icons/Check";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";
import { useAISettingsPreferences } from "@/features/settings/context/ai";
import {
  AI_INIT_MODES,
  type AiEngineId,
  type AiInitMode,
} from "../data/aiInitMode";
import {
  settingsAiEngineShortLabel,
  settingsAiInitModeDescription,
  settingsAiInitModeLabel,
  settingsAiInitModeSheetTitle,
} from "../labels/aiInitModeLabels";

function AiInitModeOption({
  mode,
  selected,
  onPress,
}: {
  mode: AiInitMode;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable className="py-4" onPress={onPress}>
      <View className="flex flex-row justify-between">
        <View className="flex-1">
          <H4>{settingsAiInitModeLabel(mode)}</H4>
          <Typography className="text-sm text-muted-foreground">
            {settingsAiInitModeDescription(mode)}
          </Typography>
        </View>
        <View>{selected ? <Check className="text-primary" /> : null}</View>
      </View>
    </Pressable>
  );
}

function AiInitModePickerBody({
  selected,
  onSelect,
}: {
  selected: AiInitMode;
  onSelect: (value: AiInitMode) => void;
}) {
  const { dismiss } = useBottomSheetModal();

  return (
    <BottomSheetView className="gap-5 pt-6 bg-background px-4 pb-6">
      {AI_INIT_MODES.map((mode) => (
        <AiInitModeOption
          key={mode}
          mode={mode}
          selected={mode === selected}
          onPress={() => {
            onSelect(mode);
            dismiss();
          }}
        />
      ))}
    </BottomSheetView>
  );
}

export function AiInitModeRow({
  engine,
  borderBottom = true,
  className,
  surface,
}: {
  engine: AiEngineId;
  borderBottom?: boolean;
  className?: string;
  surface?: "card" | "none";
}) {
  const { colorScheme } = useColorScheme();
  const mode = useAISettingsPreferences((state) => state.aiInitModes[engine]);
  const setAiInitMode = useAISettingsPreferences(
    (state) => state.setAiInitMode
  );

  const onSelect = useCallback(
    (value: AiInitMode) => {
      setAiInitMode(engine, value);
    },
    [engine, setAiInitMode]
  );

  return (
    <BottomSheet>
      <BottomSheetOpenTrigger asChild>
        <ListItem
          className={className}
          surface={surface}
          label={settingsAiEngineShortLabel(engine)}
          borderBottom={borderBottom}
          itemRight={() => (
            <Typography
              variant="p"
              style={{
                fontSize: 14,
                color: hsl("muted-foreground", colorScheme),
                marginRight: 4,
              }}
            >
              {settingsAiInitModeLabel(mode)}
            </Typography>
          )}
        />
      </BottomSheetOpenTrigger>
      <BottomSheetContent
        backgroundStyle={{ backgroundColor: hsl("background", colorScheme) }}
      >
        <BottomSheetHeader className="bg-background">
          <Typography variant="h3" padding={false}>
            {settingsAiInitModeSheetTitle(engine)}
          </Typography>
        </BottomSheetHeader>
        <AiInitModePickerBody selected={mode} onSelect={onSelect} />
      </BottomSheetContent>
    </BottomSheet>
  );
}
