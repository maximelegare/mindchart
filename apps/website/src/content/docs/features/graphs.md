---
title: Graphs
description: Category and folder graphs, and how to switch between them.
---

The **Graph** tab draws the current workspace as nested circles. Lists are for writing. The graph is for seeing structure and jumping into a note. See also [Graphs](/core-concepts/graphs/) in Core Concepts.

Switch modes with the **Categories** and **Folders** tabs on the graph.

## Categories graph

**Categories** groups **thoughts**. Each thought is a leaf. Parent circles are categories (the tints you assign while writing) and the folders those thoughts live in.

Use this mode when you want “all ideas of this kind,” not “everything in this folder.”

### Folder levels

A **Folder levels** control sets how deep the category graph keeps the folder tree before it merges deeper thoughts:

| Setting      | Meaning                                                   |
| ------------ | --------------------------------------------------------- |
| **1 level**  | Only root folders. Deeper thoughts fold into those roots. |
| **2 levels** | Root folders plus their children. Default.                |
| **3 levels** | The full folder tree under each category.                 |

Pick a shallower depth when the map feels too nested. Pick 3 when you want every folder visible.

## Folders graph

**Folders** follows the folder tree. Leaves are **notes**, not individual thoughts. Empty folders still appear so you can navigate into them; they look muted.

Use this mode when you want the same shape as the notes list and the [breadcrumbs](/features/navigation/).

## Moving around

- Tap a circle to zoom in.
- Breadcrumbs at the top show the path you zoomed through. Tap a crumb to go back up.
- Tap a thought (categories) or a note (folders) to open that note.
- From a thought in a note, the graph button focuses the map on that node.

If [linked breadcrumbs](/features/navigation/) are on, zooming a folder on the graph updates the Notes tab to the same folder.

## After you save

Saving a note updates [embeddings](/ai/embeddings/) in the background. The graph may wait until that finishes so the map is not stale.
