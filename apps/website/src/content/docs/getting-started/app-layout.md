---
title: Overall Layout
description: An overview of MindChart’s main interface, including tabs, headers, navigation, and common actions.
---

MindChart's main interface is organized around two main views: **Notes** and **Graph**. Both belong to the same workspace and share a consistent layout, with navigation and controls that adapt to the active view.

The interface is made up of a main header, a page header, the page content, and a floating **Create** button.

Some screens, such as **Settings** and individual note details, open above the main interface an may modify the main layout.

### Bottom tabs

The bottom navigation lets you switch between the two main views of your workspace.

| Tab       | Description                                                                                     |
| --------- | ----------------------------------------------------------------------------------------------- |
| **Notes** | Browse and manage notes in the current folder. See [Notes list](/pages-and-layout/notes-list/). |
| **Graph** | Explore thoughts visually as nested circles. See [Graph](/pages-and-layout/graph/).             |

MindChart opens on **Notes** by default.

Switching between **Notes** and **Graph** does not necessarily change your current location. Each tab can maintain its own navigation position, allowing you to browse a folder in Notes while exploring a different area in Graph.

If you prefer both tabs to follow the same location, enable [linked breadcrumbs](/features/navigation/#breadcrumbs). When enabled, navigating to another folder in one tab also updates the other. It is enabled by default.

### Main header

The main header appears at the top of both tabs and provides access to workspace-wide actions.

It displays the MindChart logo and gives you access to:

- **Search:** Find thoughts in the current workspace without having to browse through folders manually.
- **More options:** Open additional application options, including **Settings**.

### Page header

Directly below the main header is the **page header**. Unlike the main header, which provides access to general application actions, the page header contains controls specific to the active view.

Its contents change depending on where you are:

- **Notes:** Displays breadcrumbs and folder-related options for navigating and filtering the notes list.
- **Graph:** Provides **Categories** and **Folders** options to change how thoughts are organized and displayed.

Use the options button on the left side of the page header to expand or collapse it. When expanded, the available controls are displayed. When collapsed, the page header takes up less space, leaving more room for the page content.

For more information about breadcrumbs, navigation, and how the two tabs stay synchronized, see [Navigation](/features/navigation/).

### Page content

The page content occupies the main area between the headers and bottom navigation. It changes depending on the selected tab and your current location.

### Floating Create button

The floating **Create** button is available on both tabs and provides a central place to create new content.

Tap it to access the following actions:

| Action              | Description                                                                                 |
| ------------------- | ------------------------------------------------------------------------------------------- |
| **New note**        | Opens a blank [note details](/pages-and-layout/note-details/) screen in the current folder. |
| **New folder**      | Creates a folder in the folder tree.                                                        |
| **AI Generated...** | Creates a structured note from a voice recording or typed text.                             |

Every note must belong to a folder. If you are at the root of the workspace, select or create a folder before creating a note.

### Folder tree

The folder tree provides a hierarchical view of your workspace, making it easier to navigate between folders and the notes they contain.

Open it using the folder-tree chip in the Notes page header. The same tree is also accessible from the Graph tab.

From the folder tree, you can:

- **Open a folder** to browse its contents.
- **Open a note** to view its details.
- **Create child folders** when nesting is allowed.

The folder tree provides a consistent way to navigate your workspace without having to return to the root each time.

When [linked breadcrumbs](/features/navigation/) are enabled, selecting a folder also updates the location shown in the other tab. Otherwise, Notes and Graph maintain their own navigation positions.

### Contextual actions

MindChart provides additional actions through contextual bottom sheets.

Press and hold an element to open a bottom sheet containing actions related to that item. This interaction is available for elements such as notes, folders, and graph nodes.

The available actions depend on the selected element. This lets you access relevant operations directly from where you are, without having to navigate through separate menus.
