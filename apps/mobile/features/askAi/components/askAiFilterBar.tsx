import { useMemo } from "react";
import { ScrollView, View } from "react-native";
import type { AiChatMessage } from "@repo/zod-schemas";
import { PageOptionsHeaderContainer } from "@/components/layout/page/pageOptionsHeaderContainer";
import { Button } from "@/components/ui";
import { Typography } from "@/components/ui/typography";
import { OptionsSheet } from "@/features/contentList/components/optionsBar/components/optionsSheet";
import { useLocaleContext } from "@/features/translations/context/translations";
import {
  useAskAiChatFilterStore,
  type AskAiDateFilter,
  type AskAiKindFilter,
} from "../context/askAiChatFilterStore";
import {
  askAiClearChatLabel,
  askAiFilterDateAllLabel,
  askAiFilterDateSheetTitle,
  askAiFilterTypeAllLabel,
  askAiFilterTypeDraftLabel,
  askAiFilterTypeNoteLabel,
  askAiFilterTypeSavedLabel,
  askAiFilterTypeSheetTitle,
} from "../labels/askAiLabels";
import { isVisibleAskAiMessage } from "../utils/filterAskAiMessages";
import {
  askAiMessageDayKey,
  formatAskAiFilterDate,
} from "../utils/formatMessageTime";

const KIND_OPTIONS: {
  value: AskAiKindFilter;
  icon: "message-circle-text" | "notebook-text" | "circle-check" | "pencil";
}[] = [
  { value: "all", icon: "message-circle-text" },
  { value: "generated-note", icon: "notebook-text" },
  { value: "saved", icon: "circle-check" },
  { value: "draft", icon: "pencil" },
];

const kindLabel = (value: AskAiKindFilter) => {
  if (value === "generated-note") return askAiFilterTypeNoteLabel();
  if (value === "saved") return askAiFilterTypeSavedLabel();
  if (value === "draft") return askAiFilterTypeDraftLabel();
  return askAiFilterTypeAllLabel();
};

export const AskAiFilterBar = ({
  messages,
  canClear = false,
  onClear,
}: {
  messages: AiChatMessage[];
  canClear?: boolean;
  onClear?: () => void;
}) => {
  const { locale } = useLocaleContext();
  const kindFilter = useAskAiChatFilterStore((state) => state.kindFilter);
  const dateFilter = useAskAiChatFilterStore((state) => state.dateFilter);
  const setKindFilter = useAskAiChatFilterStore((state) => state.setKindFilter);
  const setDateFilter = useAskAiChatFilterStore((state) => state.setDateFilter);

  const dateOptions = useMemo(() => {
    const days: AskAiDateFilter[] = ["all"];
    const seen = new Set<string>();
    for (let index = messages.length - 1; index >= 0; index -= 1) {
      const message = messages[index];
      if (!message || !isVisibleAskAiMessage(message)) continue;
      const day = askAiMessageDayKey(message.createdAt);
      if (!day || seen.has(day)) continue;
      seen.add(day);
      days.push(day);
    }
    return days.map((value) => ({
      value,
      icon: "calendar" as const,
    }));
  }, [messages]);

  const dateLabel = (value: AskAiDateFilter) =>
    value === "all"
      ? askAiFilterDateAllLabel()
      : formatAskAiFilterDate(value, locale);

  return (
    <PageOptionsHeaderContainer>
      <View className="h-full w-full flex-row items-center">
        <ScrollView
          horizontal
          nestedScrollEnabled
          showsHorizontalScrollIndicator={false}
          style={{ flex: 1 }}
          contentContainerStyle={{
            alignItems: "center",
            gap: 8,
            paddingRight: 4,
          }}
        >
          <OptionsSheet
            title={askAiFilterTypeSheetTitle()}
            value={kindFilter}
            options={KIND_OPTIONS}
            renderOptionLabel={kindLabel}
            renderChipLabel={kindLabel}
            onValueChange={setKindFilter}
            largeChip
            selected={kindFilter !== "all"}
          />
          <OptionsSheet
            title={askAiFilterDateSheetTitle()}
            value={dateFilter}
            options={dateOptions}
            renderOptionLabel={dateLabel}
            renderChipLabel={dateLabel}
            onValueChange={setDateFilter}
            largeChip
            selected={dateFilter !== "all"}
          />
        </ScrollView>
        <Button
          variant="ghost"
          disabled={!canClear}
          onPress={onClear}
          accessibilityRole="button"
          accessibilityLabel={askAiClearChatLabel()}
        >
          <Typography className="text-foreground">
            {askAiClearChatLabel()}
          </Typography>
        </Button>
      </View>
    </PageOptionsHeaderContainer>
  );
};
