---
title: Embeddings
description: Required on-device embeddings that power semantic search and graph connections.
---

**Embeddings are a core component of MindChart.** They are numerical representations of a thought's meaning, allowing the app to identify similarities between ideas, even when they use different words or appear in separate notes.

Whenever a thought is saved, MindChart generates an embedding locally on your device. These representations are essential for semantic search and the [graph](/core-concepts/graphs/), which use them to identify related thoughts and reveal connections across your notes.

Unlike Whisper and Qwen, the Embeddings Engine is **required** for MindChart's semantic features to work. Without it, semantic search and graph connections will be unavailable.

### When they run

Embeddings are generated automatically in the background whenever a thought is saved.

The **Embeddings Engine** initializes automatically, so you don't need to enable **Auto Connect**.

New thoughts may take a moment to become available for semantic search and graph connections while their embeddings are being generated.

### What they enable

- **Semantic search** — Find thoughts based on their meaning rather than relying solely on exact keyword matches.
- **Thought similarity** — Identify related ideas, even when they are expressed differently or stored in separate notes.
- **Graph connections** — Organize related thoughts and reveal patterns across your notes.

Search results open the corresponding note and take you directly to the matching thought.

### Available models

The embedding model is required and can be downloaded from **Settings → AI → Embeddings Engine**.

| Model                            | Download size | Purpose                                                                    |
| -------------------------------- | ------------- | -------------------------------------------------------------------------- |
| **Nomic Embed Text v1.5 (Q8_0)** | 146 MB        | Generates semantic embeddings for similarity search and graph connections. |

### Setup

1. Open **Settings → AI → Embeddings Engine**.
2. Download **Nomic Embed Text v1.5 (Q8_0)** and wait for it to finish loading.
3. The engine initializes automatically whenever needed. No **Auto Connect** setting is required.

**Make sure the model is downloaded and initialized** to use semantic search and graph connections.

### Privacy

Embeddings are generated entirely on your device. Your thoughts are never uploaded to an external service for vector generation or similarity matching.

Although the embedding model is required for semantic features, it does not rely on cloud-based processing or an internet connection once downloaded.
