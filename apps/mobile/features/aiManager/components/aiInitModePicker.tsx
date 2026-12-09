import { Pressable, View } from "react-native";
import { useCallback } from "react";
import { useBottomSheetModal } from "@gorhom/bottom-sheet";
import { H4 } from "@/components/ui/typography";
import { Typography } from "@/components/ui/typography";
import { Check } from "@/lib/icons/Check";
import { Icon } from "@/components/ui/icons/icon";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";
import { useAISettingsPreferences } from "@/features/settings/context/ai";
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetHeader,
  BottomSheetOpenTrigger,
  BottomSheetView,
} from "@/components/primitives/bottomSheet/bottom-sheet.native";
import {
  AI_INIT_MODES,
  type AiEngineId,
  type AiInitMode,
} from "../data/aiInitMode";
import {
  settingsAiInitializationLabel,
  settingsAiInitModeDescription,
  settingsAiInitModeLabel,
} from "../labels/aiInitModeLabels";
import { settingsAiInitModeColor } from "../utils/aiEngineStatus";

function InitModeOption({
  mode,
  selected,
  onPress,
}: {
  mode: AiInitMode;
  selected: boolean;
  onPress: () => void;
}) {
  const { colorScheme } = useColorScheme();
  return (
    <Pressable className="py-4" onPress={onPress}>
      <View className="flex-row items-center justify-between">
        <View className="flex-1 pr-3">
          <H4 style={{ color: settingsAiInitModeColor(mode, colorScheme) }}>
            {settingsAiInitModeLabel(mode)}
          </H4>
          <Typography className="text-sm text-muted-foreground">
            {settingsAiInitModeDescription(mode)}
          </Typography>
        </View>
        {selected ? <Check className="text-primary" /> : null}
      </View>
    </Pressable>
  );
}

function InitModePickerBody({
  selected,
  onSelect,
}: {
  selected: AiInitMode;
  onSelect: (mode: AiInitMode) => void;
}) {
  const { dismiss } = useBottomSheetModal();

  return (
    <BottomSheetView className="gap-1 pt-2 bg-background px-4 pb-6">
      {AI_INIT_MODES.map((mode) => (
        <InitModeOption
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

export function AiInitModePicker({
  engine,
  enabled,
}: {
  engine: AiEngineId;
  enabled: boolean;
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

  if (!enabled) return null;

  const divider = {
    borderBottomWidth: 1,
    borderBottomColor: hsl("border", colorScheme),
  };

  return (
    <View className="py-2" style={divider}>
      <BottomSheet>
        <BottomSheetOpenTrigger asChild>
          <Pressable>
            <Typography
              variant="h4"
              padding
              style={{ color: hsl("muted-foreground", colorScheme) }}
            >
              {settingsAiInitializationLabel()}
            </Typography>
            <View className="py-2 flex-row items-center">
              <View className="flex-1">
                <Typography
                  variant="h3"
                  padding
                  style={{ color: settingsAiInitModeColor(mode, colorScheme) }}
                >
                  {settingsAiInitModeLabel(mode)}
                </Typography>
              </View>
              <Icon name="chevron-right" color="muted-foreground" size={20} />
            </View>
          </Pressable>
        </BottomSheetOpenTrigger>
        <BottomSheetContent
          stackBehavior="push"
          style={{ zIndex: 100 }}
          backgroundStyle={{ backgroundColor: hsl("background", colorScheme) }}
        >
          <BottomSheetHeader className="bg-background">
            <Typography variant="h3" padding={false}>
              {settingsAiInitializationLabel()}
            </Typography>
          </BottomSheetHeader>
          <InitModePickerBody selected={mode} onSelect={onSelect} />
        </BottomSheetContent>
      </BottomSheet>
    </View>
  );
}
