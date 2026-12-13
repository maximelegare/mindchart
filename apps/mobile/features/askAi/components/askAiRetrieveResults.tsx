import React, { useCallback, useMemo } from "react";
import { Pressable, View } from "react-native";
import { useRouter } from "expo-router";
import type { Folder } from "@repo/zod-schemas";
import { Icon } from "@/components/ui/icons/icon";
import { Typography } from "@/components/ui/typography";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";
import { useControllers } from "@/api/controllers/useControllers";
import {
  NoteWithThoughts,
  thoughtToOverviewItem,
} from "@/features/contentList/components/cards/noteWithOverview";
import { parseNoteAndThoughts } from "@/features/notes/shared/utils/parseNoteAndThoughts";
import { useOptionsBar } from "@/features/contentList/components/optionsBar/context/optionBarContext";
import { resolveAreaIcon } from "@/features/contentList/data/areaIcons";
import { isAreaFolderPath } from "@repo/sqlite";
import {
  groupRetrieveMatchesByNote,
  type AskAiRetrieveFolder,
  type AskAiRetrieveNotesPayload,
} from "../utils/parseAskAiRetrieveNotes";
import { expandRetrieveThoughts } from "../utils/expandRetrieveThoughts";
import {
  askAiOpenNoteFooterLabel,
  askAiRetrieveEmptyLabel,
  askAiRetrieveFoldersKindLabel,
  askAiRetrieveResultsKindLabel,
} from "../labels/askAiLabels";
import { AskAiMatchChip, ASK_AI_MATCH_CHIP_COLORS } from "./askAiMatchChip";

const folderFromMatch = (folder: AskAiRetrieveFolder): Folder => ({
  id: folder.folderId,
  path: folder.path,
  label: folder.label,
  color: folder.color,
  icon: folder.icon,
});

export const AskAiRetrieveResults = ({
  payload,
  timestamp,
}: {
  payload: AskAiRetrieveNotesPayload;
  timestamp?: string;
}) => {
  const router = useRouter();
  const { colorScheme } = useColorScheme();
  const handleCurrentFolderChange = useOptionsBar(
    (state) => state.handleCurrentFolderChange
  );
  const grouped = useMemo(
    () => groupRetrieveMatchesByNote(payload.matches),
    [payload.matches]
  );
  const folders = payload.folders ?? [];
  const noteIds = useMemo(() => grouped.map((note) => note.noteId), [grouped]);
  const { useFetchNotesByIdsWithThoughtsQuery } =
    useControllers().notesAndThoughts;
  const { data } = useFetchNotesByIdsWithThoughtsQuery(noteIds, {
    enabled: payload.ok && noteIds.length > 0,
  });
  const notes = useMemo(() => {
    const parsed = parseNoteAndThoughts(data) ?? [];
    const byId = new Map(parsed.map((note) => [note.id, note]));
    return grouped.flatMap((group) => {
      const note = byId.get(group.noteId);
      if (!note) return [];
      const matchedIds = new Set(
        group.thoughtIds.filter((thoughtId) => thoughtId.length > 0)
      );
      const thoughts = (
        matchedIds.size > 0
          ? expandRetrieveThoughts(
              note.thoughts as Array<{ id: string }>,
              matchedIds
            )
          : note.thoughts
      ) as typeof note.thoughts;
      return [
        {
          id: note.id,
          title: note.title,
          createdAt: note.createdAt ?? "",
          overviewItems: thoughts.map((thought) => ({
            ...thoughtToOverviewItem(thought),
            highlighted: matchedIds.has(thought.id),
          })),
          matchLevel: group.matchLevel,
          matchPercent: group.matchPercent,
        },
      ];
    });
  }, [data, grouped]);

  const openNote = useCallback(
    (id: string) => {
      router.push({
        pathname: "/ask-ai/note/[id]",
        params: { id },
      });
    },
    [router]
  );

  const openFolder = useCallback(
    (folderId: string) => {
      handleCurrentFolderChange(folderId);
      router.push("/notes");
    },
    [handleCurrentFolderChange, router]
  );

  const hasNotes = grouped.length > 0;
  const hasFolders = folders.length > 0;

  if (!payload.ok || (!hasNotes && !hasFolders)) {
    return (
      <View
        className="self-start max-w-[85%] rounded-2xl px-3 py-2"
        style={{
          backgroundColor: hsl("muted", colorScheme),
        }}
      >
        <Typography className="text-foreground">
          {payload.error || askAiRetrieveEmptyLabel()}
        </Typography>
        {timestamp ? (
          <Typography
            variant="span"
            className="mt-1 text-xs text-foreground"
            style={{ opacity: 0.55, textAlign: "right" }}
          >
            {timestamp}
          </Typography>
        ) : null}
      </View>
    );
  }

  return (
    <View
      className="self-start w-full overflow-hidden rounded-2xl"
      style={{
        maxWidth: "90%",
        backgroundColor: hsl("muted", colorScheme),
      }}
    >
      {hasNotes ? (
        <>
          <View
            className="flex-row items-center gap-1.5 px-3 pt-2.5 pb-2"
            style={{ opacity: 0.45 }}
          >
            <Icon name="search" size={13} color="foreground" />
            <Typography
              variant="span"
              className="text-xs text-foreground"
              style={{ includeFontPadding: false }}
            >
              {askAiRetrieveResultsKindLabel()}
            </Typography>
          </View>
          <View className="gap-4 px-2.5 pb-2.5">
            {notes.map((note) => (
              <NoteWithThoughts
                key={note.id}
                id={note.id}
                title={note.title}
                date={note.createdAt}
                overviewItems={note.overviewItems}
                showAllContent
                hideMenu
                headerTrailing={
                  <AskAiMatchChip
                    level={note.matchLevel}
                    percent={note.matchPercent}
                  />
                }
                footerLabel={askAiOpenNoteFooterLabel()}
                highlightColor={
                  ASK_AI_MATCH_CHIP_COLORS[note.matchLevel].highlight
                }
                onPress={openNote}
              />
            ))}
          </View>
        </>
      ) : null}
      {hasFolders ? (
        <>
          <View
            className="flex-row items-center gap-1.5 px-3 pt-2.5 pb-2"
            style={{ opacity: 0.45 }}
          >
            <Icon name="folder" size={13} color="foreground" />
            <Typography
              variant="span"
              className="text-xs text-foreground"
              style={{ includeFontPadding: false }}
            >
              {askAiRetrieveFoldersKindLabel()}
            </Typography>
          </View>
          <View className="gap-2 px-2.5 pb-2.5">
            {folders.map((folder) => {
              const item = folderFromMatch(folder);
              return (
                <Pressable
                  key={folder.folderId}
                  onPress={() => openFolder(folder.folderId)}
                  className="flex-row items-center gap-2 rounded-2xl bg-card px-3 py-2.5"
                >
                  <Icon
                    name={
                      isAreaFolderPath(item.path)
                        ? resolveAreaIcon(item.icon)
                        : "folder"
                    }
                    color="muted-foreground"
                    size={16}
                  />
                  <Typography
                    variant="h4"
                    numberOfLines={1}
                    className="min-w-0 flex-1"
                  >
                    {folder.label}
                  </Typography>
                  <AskAiMatchChip
                    level={folder.matchLevel}
                    percent={folder.matchPercent}
                  />
                </Pressable>
              );
            })}
          </View>
        </>
      ) : null}
      {timestamp ? (
        <Typography
          variant="span"
          className="px-3 pb-2 text-xs text-foreground"
          style={{ opacity: 0.55, textAlign: "right" }}
        >
          {timestamp}
        </Typography>
      ) : null}
    </View>
  );
};
