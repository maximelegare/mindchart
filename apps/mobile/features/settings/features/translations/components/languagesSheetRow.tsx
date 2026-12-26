import { View } from "react-native";
import { useMemo } from "react";
import { useBottomSheetModal } from "@gorhom/bottom-sheet";

import { Typography } from "@/components/ui/typography";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  LANGUAGES,
  type LanguageCode,
} from "@/features/translations/constants/lang";

export function LanguagePickerBody({
  selected,
  onSelect,
}: {
  selected: LanguageCode;
  onSelect: (value: LanguageCode) => void;
}) {
  const { dismiss } = useBottomSheetModal();

  const languages = useMemo(
    () =>
      Array.from(LANGUAGES.entries()).map(([code, label]) => ({
        code: code as LanguageCode,
        label,
      })),
    []
  );

  return (
    <View className="gap-3 py-2">
      <RadioGroup
        value={selected}
        onValueChange={(value) => {
          onSelect(value as LanguageCode);
          dismiss();
        }}
      >
        {languages.map((language) => {
          const labelId = `language-${language.code}`;
          return (
            <View
              key={language.code}
              className="flex-row items-center justify-between py-2"
              onTouchStart={() => {
                onSelect(language.code);
                dismiss();
              }}
            >
              <Typography variant="h4" nativeID={labelId}>
                {language.label}
              </Typography>
              <RadioGroupItem aria-labelledby={labelId} value={language.code} />
            </View>
          );
        })}
      </RadioGroup>
    </View>
  );
}
