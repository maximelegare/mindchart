---
title: Navigating the App
description: Explore the Notes and Graph tabs, navigate your folder tree, create notes, and access contextual actions.
---

MindChart has two main tabs at the bottom of the screen: **Notes** and **Graph**. Both share a folder tree and a floating **Create** button.

You can also **press and hold elements** throughout the app to open a bottom sheet with actions related to the selected item. The available options depend on the type of element.

### Notes tab

The **Notes** tab is where you browse and write. You see the notes in the folder you have open. Open a note to read it, tap **Edit** to change its contents, then **Save**.

This is the writing side of the app: titles, headings, bullets, checklists, and categories.

You can browse notes within a folder or switch to a flat list showing all notes without grouping them by folder.

### Graph tab

The **Graph** tab is the visual side of the same workspace. Thoughts appear as nodes. You can switch layouts (for example, by folder or category) and tap a node to jump back into its note.

Use this tab when you want to explore thoughts visually rather than browse a list. Saving a note updates embeddings in the background, so the graph may take a moment to reflect the changes.

The [Embeddings](/ai/embeddings/) model must be downloaded for semantic connections to work.

### Folder tree

Open the folder tree from the header to move around your workspace. It shows folders and the notes inside them, with breadcrumbs back to the root.

- Tap a folder to open it in the current tab.
- Tap a note to open it.
- Create a child folder from here when nesting is allowed.

The same tree is available from **Notes** and **Graph**. When breadcrumb linking is enabled, navigating in one tab also updates the other tab to the same location.

### Creating a note

The floating **Create** button stays available on both tabs.

| Action              | What it does                                                          |
| ------------------- | --------------------------------------------------------------------- |
| **New note**        | Opens a blank note in the current folder.                             |
| **New folder**      | Creates a folder in the tree.                                         |
| **AI Generated...** | Starts from a recording or typed text, then builds a structured note. |

A new note needs a folder. If you are at the root, create or select a folder first.

**AI Generated...** can use a voice recording or typed text to generate a structured note:

- [Whisper](/ai/speech-to-text/) transcribes voice recordings.
- [Qwen](/ai/qwen/) generates the note and its thoughts from the transcript or typed text.

Download the required models under **Settings → AI**. They run locally on your device once downloaded.
