---
title: Auto Connect
description: Automatically initialize downloaded AI models when MindChart launches.
---

**Auto Connect** initializes your downloaded AI models when MindChart starts, so they are ready when you need them.

You can find the switch under **Settings → AI**. It is **enabled by default**.

The setting controls the automatic initialization of **Whisper** and **Llama Chat (Qwen)**. The **Embeddings Engine** always initializes automatically, regardless of this setting.

### What it loads

| Engine                         | Auto Connect enabled                   | Auto Connect disabled                       |
| ------------------------------ | -------------------------------------- | ------------------------------------------- |
| [Embeddings](/ai/embeddings/)  | Initializes automatically              | Still initializes automatically             |
| [Whisper](/ai/speech-to-text/) | Initializes if the model is downloaded | Remains unloaded until manually initialized |
| [Qwen (Llama Chat)](/ai/llm/)  | Initializes if the model is downloaded | Remains unloaded until manually initialized |

**Auto Connect never downloads models.** It only initializes models that are already stored on your device.

### When it runs

After you reach the main **Notes** and **Graph** tabs, MindChart checks which models are available on your device and initializes the appropriate engines.

A few things to keep in mind:

- **Workspace lock:** If your workspace is locked, Auto Connect waits until you unlock the app.
- **Loading screen:** While engines are initializing, a **Connecting to AI Models** screen may appear. It cannot be dismissed by tapping outside.
- **Missing embeddings model:** If the required embeddings model is missing, MindChart can prompt you to open Settings and download it.
- **Missing optional models:** Missing Whisper or Qwen models do not prevent you from using MindChart. You can download and initialize them whenever you need them.

### When to enable it

**Keep Auto Connect enabled** if you frequently use AI-generated notes. Whisper and Qwen will initialize automatically, so you won't have to wait for them when recording or generating a note.

**Disable it** if you mostly write notes manually or want to reduce memory and battery usage. You can still initialize Whisper and Qwen manually from Settings whenever you need them.

Keep in mind that **Embeddings always initialize automatically**, even when Auto Connect is disabled. They are required for semantic search and graph functionality.

### Setup

1. Open **Settings → AI**.
2. Download the models you intend to use.
3. Make sure **Auto Connect** is enabled (it is enabled by default).
4. Restart MindChart, or wait until the next launch after unlocking your workspace.

You can change this setting at any time. Changes to Auto Connect take effect on the next app launch.
