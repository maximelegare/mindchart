---
title: Speech to Text
description: On-device speech recognition that turns voice recordings into text.
---

**Whisper** is MindChart's speech recognition engine. It converts voice recordings into text directly on your device, without sending audio to the cloud.

The model must be downloaded and loaded before it can be used. Once initialized, Whisper transcribes your recordings locally. The resulting transcript can then be passed to [Qwen](/ai/qwen/) to generate a structured note.

### When it runs

Open the floating **Create** button, select **AI Generated...**, and start recording. Whisper processes the audio and produces a transcript that is used for note generation.

You can also provide text directly instead of recording. Whisper is only required for voice input, so downloading it is entirely optional if you prefer typing.

### Available models

Models can be downloaded from **Settings → AI → Whisper Engine**.

| Model              | Download size | Language support                     |
| ------------------ | ------------- | ------------------------------------ |
| **Tiny (English)** | 74 MB         | Optimized for English transcription. |
| **Base**           | 134 MB        | Multilingual transcription.          |

### Setup

1. Open **Settings → AI → Whisper Engine**.
2. Download either Tiny or Base and wait for it to finish loading.
3. Optionally enable **Auto Connect** to initialize Whisper automatically when MindChart launches.
