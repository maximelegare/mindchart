import React from "react";
import { Alert, Keyboard, Pressable, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import { Controller, FormProvider, useForm } from "react-hook-form";
import {
  assembleThought,
  getThoughtPlainText,
  isTextLikeThought,
  parseTextContentStyle,
  type Thought,
} from "@repo/zod-schemas";
import { Button } from "@/components/ui/button";
import { DisplayDate } from "@/components/ui/date";
import { Icon } from "@/components/ui/icons/icon";
import { Typography } from "@/components/ui/typography";
import {
  ThoughtsEditor,
  createEmptyThought,
  stripHtml,
  type ThoughtsEditorHandle,
  type ThoughtsFormValue,
} from "@/components/ui/thoughtsEditor";
import {
  FolderSelector,
  type FolderSelection,
} from "@/features/notes/shared/ui/folderSelector";
import { useControllers } from "@/api/controllers/useControllers";
import { useSaveNewNote } from "@/features/notes/noteDraft/hooks/useSaveNewNote";
import { useOptionsBar } from "@/features/contentList/components/optionsBar/context/optionBarContext";
import { useAskAiEditorChrome } from "../context/askAiEditorChromeContext";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";
import {
  askAiEditNoteAccessibilityLabel,
  askAiGeneratedNoteKindLabel,
  askAiSaveNoteLabel,
  askAiSaveNoteMissingAlertMessage,
  askAiSaveNoteMissingAlertTitle,
} from "../labels/askAiLabels";
import type { AskAiGeneratedNotePayload } from "../utils/parseAskAiGeneratedNote";

type FormValues = {
  title: string;
  thoughts: ThoughtsFormValue[];
};

const mapThoughtToFormValue = (thought: Thought, noteId: string) =>
  assembleThought({
    ...thought,
    noteId: thought.noteId || noteId,
  });

export const AskAiNoteDraftCard = ({
  payload,
  savedNote,
  timestamp,
  liftOnFocus = false,
}: {
  payload: AskAiGeneratedNotePayload;
  savedNote?: { title: string; thoughts: Thought[]; showTitles?: boolean };
  timestamp?: string;
  liftOnFocus?: boolean;
}) => {
  const [locked, setLocked] = React.useState(false);
  const [savedTitle, setSavedTitle] = React.useState<string | null>(null);
  const saved = Boolean(savedNote) || locked;
  const router = useRouter();
  const { saveNewNote } = useSaveNewNote();
  const { setNoteEditorActive } = useAskAiEditorChrome();
  const { colorScheme } = useColorScheme();
  const currentFolderId = useOptionsBar((state) => state.currentFolderId);
  const { useFetchAllCategoriesQuery } = useControllers().categories;
  const { useFetchAllFoldersQuery } = useControllers().folders;
  const { data: categoriesData } = useFetchAllCategoriesQuery();
  const { data: allFolders } = useFetchAllFoldersQuery();
  const thoughtsEditorRef = React.useRef<ThoughtsEditorHandle>(null);
  const chromeFocusedRef = React.useRef(false);
  const setChromeActive = React.useCallback(
    (active: boolean) => {
      chromeFocusedRef.current = active;
      if (active) {
        setNoteEditorActive(true, { lift: liftOnFocus });
        return;
      }
      requestAnimationFrame(() => {
        setTimeout(() => {
          if (chromeFocusedRef.current) return;
          setNoteEditorActive(false);
        }, 40);
      });
    },
    [liftOnFocus, setNoteEditorActive]
  );
  const [saving, setSaving] = React.useState(false);
  const [folderError, setFolderError] = React.useState(false);
  const [folder, setFolder] = React.useState<FolderSelection>(null);
  const note = payload.note;

  const initialThoughts = React.useMemo(() => {
    const source = savedNote?.thoughts ?? payload.thoughts;
    if (!source.length) return [createEmptyThought(note.id)];
    return source.map((thought) => mapThoughtToFormValue(thought, note.id));
  }, [note.id, payload.thoughts, savedNote?.thoughts]);

  const form = useForm<FormValues>({
    defaultValues: {
      title: savedNote?.title ?? payload.title,
      thoughts: initialThoughts,
    },
  });
  const { control, getValues, setValue } = form;

  React.useEffect(() => {
    if (folder || !currentFolderId || !allFolders?.length) return;
    const match = allFolders.find((item) => item.id === currentFolderId);
    if (match) setFolder(match);
  }, [allFolders, currentFolderId, folder]);

  const handleSave = async () => {
    if (saved || saving) return;
    const title = (getValues("title") ?? "").trim();
    setValue("title", title, { shouldDirty: true });
    const flushedFromEditor = await thoughtsEditorRef.current?.flushThoughts();
    const missing: string[] = [];
    if (!title) missing.push("a title");
    if (!folder) {
      setFolderError(true);
      missing.push("a folder");
    } else {
      setFolderError(false);
    }
    const thoughtsValid =
      thoughtsEditorRef.current?.validateRequiredContent() ?? true;
    if (missing.length > 0 || !thoughtsValid) {
      if (missing.length > 0) {
        Alert.alert(
          askAiSaveNoteMissingAlertTitle(),
          askAiSaveNoteMissingAlertMessage(missing.join(" and "))
        );
      }
      return;
    }

    const flushedThoughts = flushedFromEditor ?? getValues("thoughts");
    const showTitles = thoughtsEditorRef.current?.titlesEnabled() ?? false;
    const nextThoughts = flushedThoughts
      .filter(
        (thought) =>
          stripHtml(thought.title) ||
          stripHtml(getThoughtPlainText(thought)) ||
          thought.semanticLabel.trim()
      )
      .map((thought, index) => {
        const thoughtTitle = stripHtml(thought.title);
        const text = getThoughtPlainText(thought) || thoughtTitle;
        const semanticLabel =
          stripHtml(thought.semanticLabel) || thoughtTitle || text;
        const withText =
          thought.type === "checkbox"
            ? {
                ...thought,
                content: { text, checked: thought.content.checked },
              }
            : isTextLikeThought(thought)
              ? {
                  ...thought,
                  content: {
                    text,
                    style: parseTextContentStyle(thought.content.style),
                  },
                }
              : { ...thought, content: { text } };
        return {
          ...withText,
          title: thought.title.trim(),
          semanticLabel,
          position: index,
          noteId: note.id,
        };
      });

    if (nextThoughts.length === 0) {
      thoughtsEditorRef.current?.validateRequiredContent();
      return;
    }

    setValue("thoughts", nextThoughts as ThoughtsFormValue[], {
      shouldDirty: false,
    });
    Keyboard.dismiss();
    setSaving(true);
    try {
      await saveNewNote(
        {
          ...note,
          title,
          folderId: folder?.id ?? null,
          showTitles,
        },
        nextThoughts as Thought[]
      );
      setSavedTitle(title);
      setLocked(true);
    } catch (error) {
      console.error("Ask AI note save failed:", error);
      Alert.alert("Couldn't save", "Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const openNoteDetails = () => {
    if (!saved) return;
    Keyboard.dismiss();
    router.push({
      pathname: "/ask-ai/note/[id]",
      params: { id: note.id, mode: "edit" },
    });
  };

  return (
    <FormProvider {...form}>
      <View className="w-[90%] self-start">
        <View className="rounded-2xl border border-border">
          <View>
            <View
              className="flex-row items-center justify-between px-3 pt-2.5 pb-2"
              style={{ opacity: 0.45 }}
            >
              <View className="flex-row items-center gap-1.5">
                <Icon name="notebook-text" size={13} color="foreground" />
                <Typography
                  variant="span"
                  className="text-xs text-foreground"
                  style={{ includeFontPadding: false }}
                >
                  {askAiGeneratedNoteKindLabel()}
                </Typography>
              </View>
              {saved ? (
                <Pressable
                  onPress={openNoteDetails}
                  accessibilityRole="button"
                  accessibilityLabel={askAiEditNoteAccessibilityLabel()}
                  hitSlop={8}
                >
                  <Icon name="pencil" size={14} color="foreground" />
                </Pressable>
              ) : null}
            </View>

            <View className="px-3 pb-1">
              <Controller
                control={control}
                name="title"
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    value={
                      saved ? savedNote?.title || savedTitle || value : value
                    }
                    onChangeText={onChange}
                    editable={!saved}
                    onFocus={() => {
                      thoughtsEditorRef.current?.blurToolbarSession();
                      setChromeActive(true);
                    }}
                    onBlur={() => setChromeActive(false)}
                    placeholder="Title"
                    placeholderTextColor={hsl("muted-foreground", colorScheme)}
                    multiline
                    scrollEnabled={false}
                    textAlignVertical="top"
                    blurOnSubmit={false}
                    className="w-full m-0 p-0 bg-transparent border-0 text-foreground"
                    style={{
                      fontFamily: "QuicksandBold",
                      fontSize: 18,
                      lineHeight: 24,
                      minHeight: 24,
                      padding: 0,
                      margin: 0,
                    }}
                  />
                )}
              />
            </View>

            <View
              className="px-1"
              collapsable={false}
              style={{ minHeight: 160 }}
            >
              <ThoughtsEditor
                ref={thoughtsEditorRef}
                noteId={note.id}
                categories={categoriesData ?? []}
                defaultShowTitles={
                  savedNote?.showTitles ??
                  payload.thoughts.some((thought) =>
                    Boolean(thought.title?.trim())
                  )
                }
                readOnly={saved}
                plain
                simplified
                categoryPickerEnabled={false}
                embedInPageScroll
                dockToolbarToKeyboard
                toolbarWhenKeyboard
                onEditorFocusChange={setChromeActive}
              />
            </View>

            {saved ? null : (
              <View className="flex-row items-center justify-between gap-3 px-3 py-2.5">
                <FolderSelector
                  selectedFolder={folder}
                  onSelect={(next) => {
                    setFolder(next);
                    if (next) setFolderError(false);
                  }}
                  maxChars={16}
                  allowRoot={false}
                  error={folderError}
                />
                <Button
                  onPress={() => {
                    void handleSave();
                  }}
                  disabled={saving || !folder}
                  variant="default"
                  size="sm"
                  cornerRadius="full"
                  className="flex-row items-center gap-2 px-4"
                >
                  <Icon
                    name="circle-check"
                    color="primary-foreground"
                    size={16}
                  />
                  <Typography variant="h4">{askAiSaveNoteLabel()}</Typography>
                </Button>
              </View>
            )}
          </View>
        </View>
        {payload.note.createdAt || timestamp ? (
          <View className="mt-1.5 self-start">
            {payload.note.createdAt ? (
              <DisplayDate date={payload.note.createdAt} />
            ) : (
              <Typography
                variant="span"
                className="text-xs text-foreground"
                style={{ opacity: 0.55 }}
              >
                {timestamp}
              </Typography>
            )}
          </View>
        ) : null}
      </View>
    </FormProvider>
  );
};
