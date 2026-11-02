---
title: Note Details
description: Read, edit, and save a note — title, thoughts, folder, and attributes.
---

**Note details** is the page for a single [note](/core-concepts/notes/). You reach it from the [notes list](/pages-and-layout/notes-list/), from **Create → New note**, from **AI Generated...**, or by tapping a node on the [graph](/pages-and-layout/graph/).

The subtitle in the header is **Note**.

### View and edit

When you open an existing note you are in view mode. Tap **Edit** to change the title and thoughts.

While editing, the header shows:

- **Save** (check) — writes the note to the local database
- **Discard** (close) — drops unsaved edits

Save does not block the rest of the app. A toast appears when it finishes. You can keep browsing while embeddings update in the background.

A note **must** have a folder. Root is not allowed. If you try to save without one, MindChart asks you to pick a folder.

### New and preview notes

A brand-new note, or an AI preview you have not kept yet, starts in edit mode. Closing without saving **deletes** that draft instead of discarding edits on an existing note.

### Thoughts

The body is the thoughts editor: paragraphs, bullets, checklists, and headings. See [Thoughts](/core-concepts/thoughts/) for split, merge, and categories.

**Show Categories** / **Hide Categories** in the options row toggles category chips on thoughts. Hide them when you want a cleaner reading view.

**Raw Text** shows the original transcript or plain text when the note came from AI capture.

### Attributes

The options header on this page holds the note’s context:

- **Folder**
- **People**
- **Feeling**
- **Location**

These apply to the whole note, not to a single thought. See [Attributes vs Categories](/core-concepts/attributes-categories/).

### More options

The menu includes **Delete Note** and **Settings**. If you opened the note from the graph, deleting it returns you to Graph; otherwise you go back to the notes list.
