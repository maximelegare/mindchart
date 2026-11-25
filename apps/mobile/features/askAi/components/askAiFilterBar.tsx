import { useMemo } from "react";
import { ScrollView, View } from "react-native";
import type { AiChatMessage } from "@repo/zod-schemas";
import { PageOptionsHeaderContainer } from "@/components/layout/page/pageOptionsHeaderContainer";
import { OptionsSheet } from "@/features/contentList/components/optionsBar/components/optionsSheet";
import { useLocaleContext } from "@/features/translations/context/translations";
import {
  useAskAiChatFilterStore,
  type AskAiDateFilter,
  type AskAiTypeFilter,
} from "../context/askAiChatFilterStore";
import {
  askAiFilterDateAllLabel,
  askAiFilterDateSheetTitle,
  askAiFilterTypeAllLabel,
  askAiFilterTypeMessageLabel,
  askAiFilterTypeNoteLabel,
  askAiFilterTypeSheetTitle,
} from "../labels/askAiLabels";
import { isVisibleAskAiMessage } from "../utils/filterAskAiMessages";
import {
  askAiMessageDayKey,
  formatAskAiFilterDate,
} from "../utils/formatMessageTime";

const TYPE_OPTIONS: {
  value: AskAiTypeFilter;
  icon: "layers" | "message-circle-text" | "notebook-text";
}[] = [
  { value: "all", icon: "layers" },
  { value: "message", icon: "message-circle-text" },
  { value: "generated-note", icon: "notebook-text" },
];

const typeLabel = (value: AskAiTypeFilter) => {
  if (value === "message") return askAiFilterTypeMessageLabel();
  if (value === "generated-note") return askAiFilterTypeNoteLabel();
  return askAiFilterTypeAllLabel();
};

export const AskAiFilterBar = ({ messages }: { messages: AiChatMessage[] }) => {
  const { locale } = useLocaleContext();
  const typeFilter = useAskAiChatFilterStore((state) => state.typeFilter);
  const dateFilter = useAskAiChatFilterStore((state) => state.dateFilter);
  const setTypeFilter = useAskAiChatFilterStore((state) => state.setTypeFilter);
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
          contentContainerStyle={{
            alignItems: "center",
            gap: 8,
            paddingRight: 4,
          }}
        >
          <OptionsSheet
            title={askAiFilterTypeSheetTitle()}
            value={typeFilter}
            options={TYPE_OPTIONS}
            renderOptionLabel={typeLabel}
            renderChipLabel={typeLabel}
            onValueChange={setTypeFilter}
            largeChip
            selected={typeFilter !== "all"}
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
      </View>
    </PageOptionsHeaderContainer>
  );
};
