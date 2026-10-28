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
      customCss: [
        "./src/styles/fonts.css",
        "./src/styles/theme.css",
        "./src/styles/landing.css",
      ],
      sidebar: [
        {
          label: "Product",
          items: [
            { label: "Overview", slug: "product/overview" },
            { label: "Notes & thoughts", slug: "product/notes" },
            { label: "Knowledge graph", slug: "product/graph" },
            { label: "Search", slug: "product/search" },
            { label: "Local-first privacy", slug: "product/privacy" },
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
          label: "Guides",
          items: [
            { label: "Getting started", slug: "guides/getting-started" },
            { label: "Writing notes", slug: "guides/notes" },
            { label: "Using the graph", slug: "guides/graph" },
            { label: "Workspaces", slug: "guides/workspaces" },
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
