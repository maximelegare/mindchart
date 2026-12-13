import { memo, type ReactNode } from "react";
import { Pressable, StyleSheet, View, type TextStyle } from "react-native";
import { useRouter } from "expo-router";

import { Typography } from "@/components/ui/typography";
import { DisplayDate } from "@/components/ui/date";
import { Separator } from "@/components/ui/separator";
import {
  CARD_MENU_SLOT_WIDTH,
  CardTitleRow,
  pushNoteDetails,
} from "../shared/cardTitleRow";
import { NoteBottomSheet } from "@/features/notes/noteBottomSheet";
import {
  CHECKBOX_MARK_SIZE,
  StaticCheckboxMark,
} from "../shared/staticCheckboxMark";
import {
  getThoughtPlainText,
  isHeadingType,
  isTextLikeType,
  parseTextContentStyle,
  type ThoughtType,
} from "@repo/zod-schemas";
import { stripHtml } from "@/components/ui/thoughtsEditor";
import { hsl } from "@/utils/hsl";
import { useColorScheme } from "@/lib/useColorScheme";
import { Icon } from "@/components/ui/icons/icon";

const MAX_VISIBLE_BULLETS = 4;

const BULLET_SIZE = 6;
const TEXT_LINE_HEIGHT = 18;

const HEADING_TEXT_STYLES: Record<
  "h1" | "h2" | "h3" | "h4" | "h5" | "h6",
  TextStyle
> = {
  h1: { fontFamily: "QuicksandBold", fontSize: 28, lineHeight: 35 },
  h2: { fontFamily: "QuicksandBold", fontSize: 24, lineHeight: 31 },
  h3: { fontFamily: "QuicksandBold", fontSize: 20, lineHeight: 27 },
  h4: { fontFamily: "QuicksandBold", fontSize: 18, lineHeight: 25 },
  h5: { fontFamily: "QuicksandBold", fontSize: 16, lineHeight: 22 },
  h6: { fontFamily: "QuicksandBold", fontSize: 14, lineHeight: 20 },
};

const headingTextStyle = (type: ThoughtType): TextStyle | null =>
  isHeadingType(type) ? HEADING_TEXT_STYLES[type] : null;

const COMPACT_GAP = 4;
const TYPE_CHANGE_GAP = 8;
const PARAGRAPH_GAP = 6;

export type NoteOverviewItem = {
  type: ThoughtType;
  text: string;
  style?: "block" | "inline";
  isCompleted?: boolean;
  markerColor?: string;
  highlighted?: boolean;
};

const normalizeOverviewText = (value: string) =>
  value
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{2,}/g, "\n")
    .trim();

export function thoughtToOverviewItem(thought: {
  title?: string | null;
  type?: ThoughtType;
  content?: {
    text?: string;
    checked?: boolean;
    style?: string;
  };
  summary?: string | null;
  isCompletable?: boolean;
  isCompleted?: boolean;
}): NoteOverviewItem {
  const type = thought.type ?? "text";

  const text = normalizeOverviewText(
    stripHtml(
      thought.content?.text ||
        thought.summary ||
        thought.title ||
        (thought.content
          ? getThoughtPlainText({ content: thought.content })
          : "") ||
        ""
    )
  );

  const isCompleted =
    type === "checkbox"
      ? Boolean(thought.content?.checked)
      : Boolean(thought.isCompleted);

  return {
    type,
    text,
    style: isTextLikeType(type)
      ? parseTextContentStyle(thought.content?.style)
      : undefined,
    isCompleted,
  };
}

type ThoughtOverviewItemProps = {
  item: NoteOverviewItem;
  markerColor: string;
  highlightColor: string;
};

const ThoughtOverviewItem = memo(
  ({ item, markerColor, highlightColor }: ThoughtOverviewItemProps) => {
    const isParagraph = isTextLikeType(item.type);
    const isCheckbox = item.type === "checkbox";
    const isCompleted = isCheckbox && Boolean(item.isCompleted);

    return (
      <View className="flex-row items-start">
        {!isParagraph && (
          <View
            className="ml-1"
            style={{
              width: CHECKBOX_MARK_SIZE,
              minHeight: TEXT_LINE_HEIGHT,
              marginRight: 10,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {isCheckbox ? (
              <StaticCheckboxMark completed={Boolean(item.isCompleted)} />
            ) : (
              <View
                className="rounded-full"
                style={{
                  width: BULLET_SIZE,
                  height: BULLET_SIZE,
                  backgroundColor: item.markerColor ?? markerColor,
                }}
              />
            )}
          </View>
        )}

        <View
          className={
            isParagraph && item.style === "inline" ? undefined : "flex-1"
          }
        >
          <Typography
            variant="p"
            padding={false}
            style={{
              lineHeight: TEXT_LINE_HEIGHT,
              includeFontPadding: false,
              ...headingTextStyle(item.type),
              ...(item.highlighted
                ? {
                    alignSelf: "flex-start",
                    backgroundColor: highlightColor,
                    borderRadius: 4,
                    paddingHorizontal: 4,
                  }
                : null),
              ...(isCompleted
                ? {
                    textDecorationLine: "line-through",
                    opacity: 0.55,
                  }
                : null),
            }}
          >
            {item.text}
            {isParagraph && item.style === "inline" ? " " : ""}
          </Typography>
        </View>
      </View>
    );
  }
);

ThoughtOverviewItem.displayName = "ThoughtOverviewItem";

type ListItemProps = {
  id: string;
  title: string;
  date?: string | null;
  category?: string | null;
  overviewItems: NoteOverviewItem[];

  /** When true, render every thought instead of the truncated overview. */
  showAllContent?: boolean;

  /** Hide the overflow menu. Used by Ask AI retrieve results. */
  hideMenu?: boolean;

  /** Filled note card, or outline used in Ask AI retrieve. */
  variant?: "filled" | "outline";

  /** Replaces the overflow menu in the date row when provided. */
  headerTrailing?: ReactNode;

  /** Label shown with an arrow at the bottom of the card. */
  footerLabel?: ReactNode;

  /** Background for highlighted thoughts. Defaults to match-chip green. */
  highlightColor?: string;

  onPress?: (id: string) => void;
};

function isInlineParagraph(item: NoteOverviewItem): boolean {
  return isTextLikeType(item.type) && item.style === "inline";
}

function getItemGap(
  current: NoteOverviewItem,
  next?: NoteOverviewItem
): number {
  if (!next) {
    return 0;
  }

  if (isInlineParagraph(current) && isInlineParagraph(next)) {
    return 0;
  }

  if (
    isTextLikeType(current.type) &&
    isTextLikeType(next.type) &&
    current.style !== "inline" &&
    next.style === "inline"
  ) {
    return 0;
  }

  // Two paragraphs get the largest spacing.
  if (isTextLikeType(current.type) && isTextLikeType(next.type)) {
    return PARAGRAPH_GAP;
  }

  // Consecutive items of the same list type form a compact group.
  if (
    current.type === next.type &&
    (current.type === "li" || current.type === "checkbox")
  ) {
    return COMPACT_GAP;
  }

  // Changing between thought types gets an intermediate gap.
  return TYPE_CHANGE_GAP;
}

function groupOverviewRows(items: NoteOverviewItem[]): NoteOverviewItem[][] {
  const rows: NoteOverviewItem[][] = [];
  let index = 0;
  while (index < items.length) {
    const item = items[index];
    const next = items[index + 1];
    const startsInlineRun =
      isTextLikeType(item.type) &&
      item.style !== "inline" &&
      Boolean(next && isInlineParagraph(next));

    if (isInlineParagraph(item) || startsInlineRun) {
      const run = [item];
      index += 1;
      while (index < items.length && isInlineParagraph(items[index])) {
        run.push(items[index]);
        index += 1;
      }
      rows.push(run);
      continue;
    }

    rows.push([item]);
    index += 1;
  }
  return rows;
}

export const NoteWithThoughts: React.FC<ListItemProps> = memo(
  ({
    title,
    id,
    date,
    overviewItems,
    showAllContent = false,
    hideMenu = false,
    variant = "filled",
    headerTrailing,
    footerLabel,
    highlightColor = "hsla(142, 52%, 42%, 0.09)",
    onPress,
  }) => {
    const { push } = useRouter();
    const { colorScheme } = useColorScheme();

    const markerColor = hsl("muted-foreground", colorScheme);

    const contentItems = overviewItems.filter((item) =>
      item.text.replace(/[\s\u200B-\u200D\uFEFF]/g, "")
    );
    const hasMore =
      !showAllContent && contentItems.length > MAX_VISIBLE_BULLETS;

    const visibleItems = hasMore
      ? contentItems.slice(0, MAX_VISIBLE_BULLETS)
      : contentItems;

    const openDetails = () => {
      if (onPress) {
        onPress(id);
        return;
      }

      pushNoteDetails(push, id);
    };

    return (
      <View
        className={
          variant === "outline"
            ? "w-full rounded-2xl border border-border p-3.5 pb-4"
            : "bg-card w-full rounded-2xl p-3.5 pb-4"
        }
        collapsable={false}
      >
        <Pressable
          onPress={openDetails}
          accessibilityRole="button"
          accessibilityLabel={title}
          android_ripple={{ color: "transparent" }}
          style={StyleSheet.absoluteFillObject}
        />

        <View pointerEvents="box-none">
          <View
            className="mb-1 flex-row items-center justify-between"
            pointerEvents="box-none"
          >
            <View pointerEvents="none">
              <DisplayDate date={date} />
            </View>
            {headerTrailing ? (
              <View pointerEvents="none">{headerTrailing}</View>
            ) : hideMenu ? null : (
              <View
                className="relative items-center justify-center"
                pointerEvents="auto"
                style={{
                  width: CARD_MENU_SLOT_WIDTH,
                  height: CARD_MENU_SLOT_WIDTH,
                }}
              >
                <NoteBottomSheet noteId={id} />
              </View>
            )}
          </View>

          <View pointerEvents="none">
            <CardTitleRow title={title} />
          </View>

          <Separator
            className="mt-2 mb-3"
            color="border"
            pointerEvents="none"
          />

          {visibleItems.length > 0 && (
            <View className="ml-2" pointerEvents="none">
              {groupOverviewRows(visibleItems).map((row, rowIndex, rows) => {
                const isLastRow = rowIndex === rows.length - 1;
                const nextRow = rows[rowIndex + 1];
                const gap = getItemGap(row[row.length - 1], nextRow?.[0]);
                const wrapInline = row.length > 1 || isInlineParagraph(row[0]);

                return (
                  <View
                    key={rowIndex}
                    className={wrapInline ? "flex-row flex-wrap" : undefined}
                    style={{
                      ...(wrapInline ? { alignContent: "flex-start" } : null),
                      marginBottom: isLastRow ? 0 : gap,
                    }}
                  >
                    {row.map((item, itemIndex) => (
                      <View
                        key={itemIndex}
                        style={
                          wrapInline && isInlineParagraph(item)
                            ? undefined
                            : { width: "100%" }
                        }
                      >
                        <ThoughtOverviewItem
                          item={item}
                          markerColor={markerColor}
                          highlightColor={highlightColor}
                        />
                      </View>
                    ))}
                    {isLastRow && hasMore ? (
                      <View className="mt-1 ml-1 w-full flex-row items-center gap-1">
                        <Typography
                          variant="muted"
                          padding={false}
                          style={{
                            fontSize: 13,
                            opacity: 0.75,
                          }}
                        >
                          See more
                        </Typography>
                        <Icon
                          name="arrow-right"
                          size={12}
                          color="muted-foreground"
                          style={{ marginTop: 2 }}
                        />
                      </View>
                    ) : null}
                  </View>
                );
              })}
            </View>
          )}

          {footerLabel ? (
            <View
              className="mt-3 flex-row items-center justify-end gap-1"
              pointerEvents="none"
            >
              <Typography
                variant="muted"
                padding={false}
                style={{
                  fontSize: 13,
                  opacity: 0.75,
                }}
              >
                {footerLabel}
              </Typography>
              <Icon
                name="arrow-right"
                size={12}
                color="muted-foreground"
                style={{ marginTop: 1 }}
              />
            </View>
          ) : null}
        </View>
      </View>
    );
  },
  (prevProps, nextProps) =>
    prevProps.title === nextProps.title &&
    prevProps.id === nextProps.id &&
    prevProps.overviewItems === nextProps.overviewItems &&
    prevProps.showAllContent === nextProps.showAllContent &&
    prevProps.hideMenu === nextProps.hideMenu &&
    prevProps.headerTrailing === nextProps.headerTrailing &&
    prevProps.footerLabel === nextProps.footerLabel &&
    prevProps.highlightColor === nextProps.highlightColor &&
    prevProps.onPress === nextProps.onPress
);

NoteWithThoughts.displayName = "NoteWithThoughts";
