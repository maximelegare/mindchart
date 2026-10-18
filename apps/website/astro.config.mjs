// @ts-check
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";

export default defineConfig({
  site: "https://maximelegare.github.io",
  base: "/mindchart/website",
  integrations: [
    starlight({
      title: "MindChart",
      description:
        "Local-first notes, knowledge graphs, and on-device AI. Capture thoughts, connect them, and keep your data on your device.",
      logo: {
        light: "./src/assets/logo-light.svg",
        dark: "./src/assets/logo-dark.svg",
        alt: "MindChart",
      },
      favicon: "/favicon.svg",
      social: [
        {
          icon: "github",
          label: "GitHub",
          href: "https://github.com/maximelegare/mindchart",
        },
      ],
      customCss: ["./src/styles/fonts.css", "./src/styles/theme.css"],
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
