---
title: Graph
description: The Graph tab — Categories and Folders layouts, zoom, and opening a note from a circle.
---

The **Graph** tab draws the current workspace as nested circles. It uses the same [app layout](/pages-and-layout/app-layout/) as Notes: logo header, search, more options, and the floating **Create** button.

The options header is the **Categories** / **Folders** toggle. That is the layout of the map, not the notes-list “group by” chips.

### Categories layout

Thoughts are the leaves. Parent circles are categories (the tints on thoughts) and the folders those thoughts sit in.

Use this when you want “all thoughts of this kind,” not “everything in this folder.”

#### Folder levels

A **Folder levels** control sets how much of the folder tree the category map keeps:

| Setting      | Meaning                                                   |
| ------------ | --------------------------------------------------------- |
| **1 level**  | Only root folders. Deeper thoughts fold into those roots. |
| **2 levels** | Root plus children. Default.                              |
| **3 levels** | The full folder tree under each category.                 |

### Folders layout

The map follows the folder tree. Leaves are **notes**, not individual thoughts. Empty folders still appear so you can zoom into them; they look muted.

Use this when you want the graph to match the notes list.

### Moving around

- Tap a circle to zoom in. The camera eases to that node.
- **Breadcrumbs** show the path you zoomed through. Tap a crumb to go back up.
- Cards under the map list the circles in the current layer. Tap a card to zoom or open it.
- Tap a thought (categories) or a note (folders) to open [note details](/pages-and-layout/note-details/).

From a thought inside a note, the graph button focuses this map on that node.

If [linked breadcrumbs](/features/navigation/) are on, zooming a folder here also updates the Notes tab.

### After save

Saving a note updates [embeddings](/ai/embeddings/) in the background. The graph may wait until that finishes so the map is not stale. Semantic layout needs the embeddings model downloaded.
