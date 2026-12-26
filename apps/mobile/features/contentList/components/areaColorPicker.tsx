import { Pressable, View } from "react-native";
import { cn } from "@/lib/cn";
import { AREA_COLORS } from "../data/areaColors";

type AreaColorPickerProps = {
  value: string;
  onChange: (color: string) => void;
};

export function AreaColorPicker({ value, onChange }: AreaColorPickerProps) {
  return (
    <View className="flex-row flex-wrap" style={{ gap: 10 }}>
      {AREA_COLORS.map((color) => {
        const selected = value === color;
        return (
          <Pressable
            key={color}
            onPress={() => onChange(color)}
            accessibilityRole="button"
            accessibilityLabel={`Color ${color}`}
            accessibilityState={{ selected }}
            className={cn(
              "h-10 w-10 items-center justify-center rounded-full border-2",
              selected ? "border-primary" : "border-transparent"
            )}
          >
            <View
              className="h-8 w-8 rounded-full"
              style={{ backgroundColor: color }}
            />
          </Pressable>
        );
      })}
    </View>
  );
}
