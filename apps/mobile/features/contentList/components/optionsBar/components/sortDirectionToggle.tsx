import { View } from "react-native";
import { fbs } from "fbtee";
import type { SortDirection } from "../../../types";
import { OptionChip } from "./options/optionChip";

export function SortDirectionToggle({
  value,
  onChange,
}: {
  value: SortDirection;
  onChange: (value: SortDirection) => void;
}) {
  return (
    <View className="flex-row items-center gap-1">
      <OptionChip
        icon="arrow-down-wide-narrow"
        selected={value === "asc"}
        onPress={() => onChange("asc")}
        accessibilityLabel={fbs(
          "Sort from beginning to end",
          "Accessibility label for ascending sort direction"
        )}
      />
      <OptionChip
        icon="arrow-up-narrow-wide"
        selected={value === "desc"}
        onPress={() => onChange("desc")}
        accessibilityLabel={fbs(
          "Sort from end to beginning",
          "Accessibility label for descending sort direction"
        )}
      />
    </View>
  );
}
