import { fbs } from "fbtee";
import type { ReactNode } from "react";

export function NotesTabLabel() {
  return <fbt desc="Tab bar label: notes">Notes</fbt>;
}

export function GraphTabLabel() {
  return <fbt desc="Tab bar label: graph">Graph</fbt>;
}

export function AskAiTabLabel() {
  return <fbt desc="Tab bar label: Ask AI">Ask AI</fbt>;
}

export function getTabLabel(routeName: string): ReactNode {
  switch (routeName) {
    case "notes":
      return <NotesTabLabel />;
    case "ask-ai":
      return <AskAiTabLabel />;
    case "graph":
      return <GraphTabLabel />;
    default:
      return routeName;
  }
}

export function getTabAccessibilityLabel(routeName: string): string {
  switch (routeName) {
    case "notes":
      return fbs("Notes", "Tab bar accessibility label: notes");
    case "ask-ai":
      return fbs("Ask AI", "Tab bar accessibility label: Ask AI");
    case "graph":
      return fbs("Graph", "Tab bar accessibility label: graph");
    default:
      return routeName;
  }
}

export function tabPageFallbackTitle() {
  return fbs("Page", "Tab header fallback title");
}

export function getTabHeaderTitle(routeName: string): string {
  switch (routeName) {
    case "notes":
      return fbs("Notes", "Main header title: notes");
    case "ask-ai":
      return fbs("Ask AI", "Main header title: Ask AI");
    case "graph":
      return fbs("Graph", "Main header title: graph");
    default:
      return routeName;
  }
}

export function tabNameFromPathname(pathname: string): string {
  if (pathname === "/ask-ai" || pathname.startsWith("/ask-ai/"))
    return "ask-ai";
  if (pathname === "/graph" || pathname.startsWith("/graph/")) return "graph";
  if (pathname === "/notes" || pathname.startsWith("/notes/")) return "notes";
  return "";
}
