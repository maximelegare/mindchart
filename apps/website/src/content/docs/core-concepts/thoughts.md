---
title: Thoughts
description: The blocks that make up a note and appear as nodes on the graph.
---

A **thought** is one block of meaning: a paragraph, bullet, checkbox, or heading. Notes are lists of thoughts. The graph and search treat each thought as its own node, not as one blob of text.

## Types

| Type     | Role                                                      |
| -------- | --------------------------------------------------------- |
| Text     | A paragraph. Consecutive inline thoughts read as one run. |
| Bullet   | A list item.                                              |
| Checkbox | A completable item.                                       |
| Heading  | A foldable section title (`h1`–`h6`).                     |

## Editing

- **Enter** at the end of a thought starts a new one. Extra empty lines are not kept.
- **Enter** in the middle splits the thought at the caret.
- **Split** cuts one thought into two and can assign a category to the new side.
- **Merge** joins adjacent thoughts back into one.

A heading folds the thoughts under it. Folded thoughts stay in the note; they are only hidden in the editor.

## Categories

Open a thought’s category chip to pick a category. That tint is what the graph uses to cluster thoughts.

## Why thoughts exist

Saving a note stores thoughts separately. [Embeddings](/ai/embeddings/) are generated per thought, so search and the graph can connect a single idea across notes — not just whole pages.
