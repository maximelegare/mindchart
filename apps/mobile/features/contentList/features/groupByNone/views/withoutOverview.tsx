import { View } from "react-native";
import { ContentListNotesLayout } from "@/features/contentList/components/contentListLayout";
import { NoteWithoutOverview } from "@/features/contentList/components/cards/noteWithoutOverview";
import { PaginationControls } from "@/features/contentList/features/pagination/components/paginationControls";
import { usePaginatedNotesPlain } from "@/features/contentList/features/pagination/hooks/usePaginatedNotes";
import { useFocusEffect } from "expo-router";
import { useCallback } from "react";

export const NotesListWithoutOverviewFeature = () => {
  const { items, page, pageCount, setPage, isFetching, refetch } =
    usePaginatedNotesPlain();

  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch])
  );

  return (
    <View style={{ paddingTop: 20 }}>
      <ContentListNotesLayout>
        {items.map((n) => (
          <NoteWithoutOverview key={n.id} {...n} />
        ))}
      </ContentListNotesLayout>
      <PaginationControls
        page={page}
        pageCount={pageCount}
        onPageChange={setPage}
        isFetching={isFetching}
      />
    </View>
  );
};
