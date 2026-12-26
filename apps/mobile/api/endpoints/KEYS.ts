import { UseQueryOptions, UseMutationOptions } from "@tanstack/react-query";

export type ReactQueryOptions = Omit<
  UseQueryOptions<any, any, any, any>,
  "queryKey" | "queryFn" | "initialData"
>;

export type InferMutationOptions<F extends (...args: any) => any> =
  UseMutationOptions<
    // TData
    Awaited<ReturnType<F>>,
    // TError
    unknown,
    // TVariables
    Parameters<F>[0],
    // TContext
    unknown
  >;

export const REACT_QUERY_KEYS = {
  transcribeService: "transcribe_service",
  generateContentService: "generate_content_service",
  fetchAllCategoriesWithThoughtsInfos:
    "fetch_all_categories_with_thoughts_infos",
  fetchAllThoughtsGroupByCategory: "fetch_all_thoughts_group_by_category",
  searchNotes: "search_notes",
  deleteNoteById: "delete_note_by_id",
  deleteThoughtsByIds: "delete_thoughts_by_ids",
  updateEmbeddings: "update_embeddings",
  deleteEmbeddingsByThoughtIds: "delete_embeddings_by_thought_ids",
  updateNoteAndThoughts: "update_note_and_thoughts",
  seedDatabase: "seed_database",
  clearSeedData: "clear_seed_data",
  generateLocalEmbeddings: "generate_local_embeddings",
  insertEmbeddings: "insert_embeddings",
  upsertTitleContentEmbeddings: "upsert_title_content_embeddings",
  upsertFolderEmbeddings: "upsert_folder_embeddings",
  exportDatabase: "export_database",
  importDatabase: "import_database",
  fetchAllCategories: "fetch_all_categories",
  fetchCategoryTranslationsByLang: "fetch_category_translations_by_lang",
  fetchAiChatMessages: "fetch_ai_chat_messages",
  insertAiChatMessage: "insert_ai_chat_message",
  deleteAiChatMessages: "delete_ai_chat_messages",
  insertNoteAndThoughts: "insert_note_and_thoughts",
  fetchNotes: "fetch_notes",
  fetchThoughts: "fetch_thoughts",
  fetchNotesAndThoughts: "fetch_notes_and_thoughts",
  fetchNotesByIdsWithThoughts: "fetch_notes_by_ids_with_thoughts",
  fetchAllThoughtsWithEmbeddings: "fetch_all_thoughts_with_embeddings",
  fetchGraphData: "fetch_graph_data",
  updateGraphData: "update_graph_data",
  updateSyncGraphData: "updateSyncGraphData",
  fetchSyncGraph: "fetch_sync_graph",
  fetchPendingEmbeddings: "fetch_pending_embeddings",
  fetchMigratingStatus: "fetch_migrating_status",
  updateMigratingStatus: "update_migrating_status",
  fetchNoteDetails: "fetch_note_details",
  fetchPaginatedNotes: "fetch_paginated_notes",
  fetchPaginatedNotesAndThoughts: "fetch_paginated_notes_and_thoughts",
  fetchAllFolders: "fetch_all_folders",
  fetchAllFoldersWithNotesInfos: "fetch_all_folders_with_notes_infos",
  fetchFolderById: "fetch_folder_by_id",
  fetchChildFolders: "fetch_child_folders",
  fetchFolderContents: "fetch_folder_contents",
  insertFolder: "insert_folder",
  updateFolderLabel: "update_folder_label",
  moveFolder: "move_folder",
  deleteFolderByPath: "delete_folder_by_path",
  updateNoteFolderId: "update_note_folder_id",
  updateNotePersons: "update_note_persons",
  updateNoteFeeling: "update_note_feeling",
  updateNoteLocation: "update_note_location",
  updateNoteLastViewedAt: "update_note_last_viewed_at",
  updateThoughtCompletion: "update_thought_completion",
  updateThoughtCategory: "update_thought_category",
  fetchAllPersons: "fetch_all_persons",
  insertPerson: "insert_person",
  upsertPersonsFromContacts: "upsert_persons_from_contacts",
  fetchAllLocations: "fetch_all_locations",
  insertLocation: "insert_location",
  deleteLocation: "delete_location",
} as const;
