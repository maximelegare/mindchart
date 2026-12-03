import { Pressable, View } from "react-native";
import { Icon } from "@/components/ui/icons/icon";
import { cn } from "@/lib/cn";
import { AREA_ICONS } from "../data/areaIcons";

type AreaIconPickerProps = {
  value: string;
  onChange: (icon: string) => void;
};

export function AreaIconPicker({ value, onChange }: AreaIconPickerProps) {
  return (
    <View className="flex-row flex-wrap" style={{ gap: 8 }}>
      {AREA_ICONS.map((icon) => {
        const selected = value === icon;
        return (
          <Pressable
            key={icon}
            onPress={() => onChange(icon)}
            accessibilityRole="button"
            accessibilityLabel={`Icon ${icon}`}
            accessibilityState={{ selected }}
            className={cn(
              "h-10 w-10 items-center justify-center rounded-xl border-2",
              selected ? "border-primary" : "border-transparent"
            )}
          >
            <Icon name={icon} hslColor="#FFFFFF" size={20} />
          </Pressable>
        );
      })}
    </View>
  );
}
