// @ts-check
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";

export default defineConfig({
  site: "https://mindchart.app",
  integrations: [
    starlight({
      title: "MindChart",
      description:
        "Local-first notes, knowledge graphs, and on-device AI. Capture thoughts, connect them, and keep your data on your device.",
      logo: {
        src: "./src/assets/logo.png",
        alt: "MindChart",
      },
      favicon: "/favicon-32.png",
      head: [
        {
          tag: "link",
          attrs: { rel: "icon", href: "/favicon.ico", sizes: "any" },
        },
        {
          tag: "link",
          attrs: { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
        },
        {
          tag: "link",
          attrs: { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
        },
      ],
      social: [
        {
          icon: "github",
          label: "GitHub",
          href: "https://github.com/maximelegare/mindchart",
        },
      ],
      components: {
        ThemeProvider: "./src/components/ThemeProvider.astro",
        ThemeSelect: "./src/components/ThemeSelect.astro",
        Hero: "./src/components/Hero.astro",
        Header: "./src/components/Header.astro",
        SiteTitle: "./src/components/SiteTitle.astro",
        PageFrame: "./src/components/PageFrame.astro",
      },
      tableOfContents: {
        minHeadingLevel: 2,
        maxHeadingLevel: 4,
      },
      customCss: [
        "./src/styles/fonts.css",
        "./src/styles/theme.css",
        "./src/styles/landing.css",
      ],
      sidebar: [
        {
          label: "Getting Started",
          items: [
            { label: "Quick Start", slug: "getting-started/quick-start" },
            { label: "Overall layout", slug: "getting-started/app-layout" },
          ],
        },
        {
          label: "Core Concepts",
          items: [
            { label: "Thoughts", slug: "core-concepts/thoughts" },
            { label: "Notes", slug: "core-concepts/notes" },
            { label: "Folders", slug: "core-concepts/folders" },
            { label: "Attributes vs Categories", slug: "core-concepts/attributes-categories" },
          ],
        },
        {
          label: "Pages",
          items: [
            
            { label: "Notes list", slug: "pages/notes-list" },
            { label: "Note details", slug: "pages/note-details" },
            { label: "Graph", slug: "pages/graph" },
          ],
        },
        {
          label: "Other Features",
          items: [
            { label: "Richtext editor", slug: "features/richtext-editor" },
            { label: "Navigation", slug: "features/navigation" },
            { label: "Workspaces", slug: "features/workspaces" },
            { label: "Search", slug: "features/search" },
            { label: "Lock Screen", slug: "features/lockscreen" },
            { label: "Language", slug: "features/i18n" },
            { label: "Encryption", slug: "features/encryption" },
          ],
        },
        {
          label: "AI",
          items: [
            { label: "Speech to text", slug: "ai/speach-to-text" },
            { label: "LLM", slug: "ai/llm" },
            { label: "Embeddings", slug: "ai/embeddings" },
            { label: "Auto connect", slug: "ai/auto-connect" },
            { label: "AI privacy", slug: "ai/privacy" },
          ],
        },
        {
          label: "Download",
          items: [
            { label: "Get MindChart", slug: "download" },
            { label: "Android", slug: "download/android" },
          ],
        },
        {
          label: "Legal",
          items: [
            { label: "License", slug: "legal/license" },
            { label: "Trademark", slug: "legal/trademark" },
            { label: "Commercial use", slug: "legal/commercial" },
          ],
        },
      ],
    }),
  ],
});
