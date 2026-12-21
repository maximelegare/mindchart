import { useCallback, useRef, startTransition } from "react";
import { useLocaleContext } from "fbtee";
import type { BottomSheetModalMethods } from "@gorhom/bottom-sheet/lib/typescript/types";
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetHeader,
  BottomSheetScrollView,
} from "@/components/primitives/bottomSheet/bottom-sheet.native";
import { Typography } from "@/components/ui/typography";
import { SettingsSection } from "@/features/settings/components/settingsSection";
import { LanguagePickerBody } from "./languagesSheetRow";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";
import type { LanguageCode } from "@/features/translations/constants/lang";
import {
  getLanguageLabel,
  setStoredLocalePreference,
} from "@/features/translations/lib/localePreference";
import {
  SettingsLanguageSectionTitle,
  settingsLanguageRowDescription,
} from "@/features/settings/settingsLabels";

export function LanguageSettingSection() {
  const sheetRef = useRef<BottomSheetModalMethods>(null);
  const { colorScheme } = useColorScheme();
  const { locale, setLocale } = useLocaleContext();
  const selected = locale as LanguageCode;

  const onSelect = useCallback(
    (value: LanguageCode) => {
      setStoredLocalePreference(value);
      startTransition(() => {
        setLocale(value);
      });
    },
    [setLocale]
  );

  return (
    <BottomSheet>
      <SettingsSection
        title={<SettingsLanguageSectionTitle />}
        icon="languages"
        description={settingsLanguageRowDescription()}
        value={getLanguageLabel(selected)}
        showChevron={false}
        onPress={() => sheetRef.current?.present()}
      />
      <BottomSheetContent
        ref={sheetRef}
        stackBehavior="push"
        enableDynamicSizing={false}
        snapPoints={["88%"]}
        backgroundStyle={{ backgroundColor: hsl("background", colorScheme) }}
      >
        <BottomSheetHeader className="bg-background">
          <Typography variant="h3" padding={false}>
            <SettingsLanguageSectionTitle />
          </Typography>
        </BottomSheetHeader>
        <BottomSheetScrollView
          className="bg-background px-4"
          contentContainerStyle={{ paddingBottom: 40, gap: 8 }}
        >
          <LanguagePickerBody selected={selected} onSelect={onSelect} />
        </BottomSheetScrollView>
      </BottomSheetContent>
    </BottomSheet>
  );
}
