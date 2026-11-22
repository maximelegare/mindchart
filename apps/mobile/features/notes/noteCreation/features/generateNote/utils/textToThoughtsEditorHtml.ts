import type { ThoughtType } from "@repo/zod-schemas";

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const thoughtItemHtml = (text: string, type: ThoughtType, checked = false) => {
  const completed = type === "checkbox" && checked;
  return (
    `<div class="thought-item" data-thought-type="${type}" data-category-id="uncategorized" data-completable="${type === "checkbox"}" data-completed="${completed}">` +
    `<div class="thought-summary">${escapeHtml(text)}</div>` +
    `</div>`
  );
};

/** Turn free-form generated notes into HTML the thoughts editor can parse. */
export const textToThoughtsEditorHtml = (text: string) => {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const items: string[] = [];

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;

    const heading = /^(#{1,6})\s+(.+)$/.exec(line);
    if (heading) {
      const level = Math.min(heading[1].length, 6);
      const type = `h${level}` as ThoughtType;
      items.push(thoughtItemHtml(heading[2] ?? "", type));
      continue;
    }

    const checkbox = /^(?:[-*•]\s*)?\[(x| )\]\s*(.+)$/i.exec(line);
    if (checkbox) {
      items.push(
        thoughtItemHtml(
          checkbox[2] ?? "",
          "checkbox",
          checkbox[1]?.toLowerCase() === "x"
        )
      );
      continue;
    }

    const bullet = /^(?:[-*•]|\d+[.)])\s+(.+)$/.exec(line);
    if (bullet) {
      items.push(thoughtItemHtml(bullet[1] ?? "", "li"));
      continue;
    }

    items.push(thoughtItemHtml(line, "li"));
  }

  if (items.length === 0 && text.trim()) {
    items.push(thoughtItemHtml(text.trim(), "li"));
  }

  return `<div class="mc-thoughts">${items.join("")}</div>`;
};
