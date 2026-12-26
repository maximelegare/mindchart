import React, { useMemo, useState } from "react";
import { Pressable, View } from "react-native";
import {
  BottomSheetScrollView,
  BottomSheetTextInput,
} from "@/components/primitives/bottomSheet/bottom-sheet.native";
import { Typography } from "@/components/ui";
import { Check } from "@/lib/icons/Check";
import { cn } from "@/lib/cn";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";
import {
  filterDefaultEmptyLabel,
  filterDefaultSearchPlaceholder,
} from "./notesFilterLabels";

export type FilterAttributeOption = {
  id: string;
  label: string;
  leading?: React.ReactNode;
};

type FilterAttributePickerProps = {
  options: FilterAttributeOption[];
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  /** `single` replaces the selection; `multiple` toggles ids in the list. */
  selectionMode?: "single" | "multiple";
  searchable?: boolean;
  searchPlaceholder?: string;
  emptyLabel?: string;
};

export const FilterAttributePicker = ({
  options,
  selectedIds,
  onChange,
  selectionMode = "multiple",
  searchable = false,
  searchPlaceholder = filterDefaultSearchPlaceholder(),
  emptyLabel = filterDefaultEmptyLabel(),
}: FilterAttributePickerProps) => {
  const { colorScheme } = useColorScheme();
  const [search, setSearch] = useState("");
  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return options;
    return options.filter((option) =>
      option.label.toLowerCase().includes(query)
    );
  }, [options, search]);

  const toggle = (id: string) => {
    if (selectionMode === "single") {
      onChange(selectedSet.has(id) ? [] : [id]);
      return;
    }
    if (selectedSet.has(id)) {
      onChange(selectedIds.filter((selectedId) => selectedId !== id));
      return;
    }
    onChange([...selectedIds, id]);
  };

  return (
    <View className="flex-1 bg-background" style={{ flex: 1 }}>
      {searchable ? (
        <View className="px-4 pt-3">
          <BottomSheetTextInput
            value={search}
            onChangeText={setSearch}
            placeholder={searchPlaceholder}
            placeholderTextColor={hsl("muted-foreground", colorScheme)}
            className="h-12 rounded-lg border-0 bg-card px-3 text-base leading-5"
            autoCorrect={false}
            autoCapitalize="none"
          />
        </View>
      ) : null}

      <BottomSheetScrollView
        className="bg-background px-4"
        contentContainerStyle={{ paddingBottom: 16 }}
      >
        {filtered.length === 0 ? (
          <Typography variant="p" className="py-4 text-muted-foreground">
            {emptyLabel}
          </Typography>
        ) : (
          <View className="gap-1">
            {filtered.map((option) => {
              const selected = selectedSet.has(option.id);
              return (
                <Pressable
                  key={option.id}
                  onPress={() => toggle(option.id)}
                  className={cn(
                    "w-full flex-row items-center justify-between gap-2 rounded-lg px-2 py-3",
                    selected && "bg-border"
                  )}
                >
                  <View className="min-w-0 flex-1 flex-row items-center gap-2">
                    {option.leading}
                    <Typography
                      variant="p"
                      className="shrink text-foreground"
                      numberOfLines={1}
                    >
                      {option.label}
                    </Typography>
                  </View>
                  {selected ? (
                    <Check className="text-accent-foreground" />
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        )}
      </BottomSheetScrollView>
    </View>
  );
};
