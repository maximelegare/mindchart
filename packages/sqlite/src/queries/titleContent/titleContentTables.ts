import { alias } from "drizzle-orm/sqlite-core";
import { TitleContentTable } from "../../schema.root";

export const NoteTitleContentTable = alias(
  TitleContentTable,
  "note_title_content"
);

export const ThoughtTitleContentTable = alias(
  TitleContentTable,
  "thought_title_content"
);
