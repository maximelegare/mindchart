import type { ThoughtType } from "@repo/zod-schemas";

export const ONBOARDING_AREA_LABEL = "Onboarding";
export const ONBOARDING_AREA_COLOR = "hsl(190, 72%, 40%)";
export const ONBOARDING_AREA_ICON = "plane";
export const ONBOARDING_NOTE_ID = "note_onboarding_whats_in_a_note_v3";
export const PREVIOUS_ONBOARDING_NOTE_IDS = [
  "note_onboarding_whats_in_a_note",
  "note_onboarding_whats_in_a_note_v2",
];
export const ONBOARDING_NOTE_TITLE = "What's in a note";
export const ONBOARDING_NOTE_SUMMARY =
  "A tour of thought types in the editor, and the categories that color them.";

export type OnboardingThoughtDef = {
  type: ThoughtType;
  title: string;
  text: string;
  semanticLabel: string;
  categoryId: string;
  style?: "block" | "inline";
  checked?: boolean;
};

export const ONBOARDING_THOUGHTS: OnboardingThoughtDef[] = [
  {
    type: "h1",
    title: "",
    text: "Thought types",
    semanticLabel: "Thought types",
    categoryId: "uncategorized",
  },
  {
    type: "h2",
    title: "",
    text: "Heading 2",
    semanticLabel: "Heading 2",
    categoryId: "uncategorized",
  },
  {
    type: "h3",
    title: "",
    text: "Heading 3",
    semanticLabel: "Heading 3",
    categoryId: "uncategorized",
  },
  {
    type: "h4",
    title: "",
    text: "Heading 4",
    semanticLabel: "Heading 4",
    categoryId: "uncategorized",
  },
  {
    type: "h5",
    title: "",
    text: "Heading 5",
    semanticLabel: "Heading 5",
    categoryId: "uncategorized",
  },
  {
    type: "h6",
    title: "",
    text: "Heading 6",
    semanticLabel: "Heading 6",
    categoryId: "uncategorized",
  },
  {
    type: "text",
    title: "Longer writing",
    text: "Use a text block for longer writing.",
    semanticLabel: "Longer writing",
    categoryId: "observation",
  },
  {
    type: "text",
    title: "Add bold italic",
    text: "You can add <b>bold</b>, <i>italic</i>, and <u>underline</u>.",
    semanticLabel: "Add bold italic",
    categoryId: "uncategorized",
    style: "inline",
  },
  {
    type: "li",
    title: "Short points",
    text: "Bullets are for lists and short points.",
    semanticLabel: "Short points",
    categoryId: "idea",
  },
  {
    type: "li",
    title: "Add many",
    text: "Add as many as you need.",
    semanticLabel: "Add many",
    categoryId: "idea",
  },
  {
    type: "checkbox",
    title: "Open task",
    text: "An open task you still need to do.",
    semanticLabel: "Open task",
    categoryId: "action",
    checked: false,
  },
  {
    type: "checkbox",
    title: "Already checked off",
    text: "A finished task, already checked off.",
    semanticLabel: "Already checked off",
    categoryId: "action",
    checked: true,
  },
  {
    type: "h2",
    title: "",
    text: "Categories",
    semanticLabel: "Categories",
    categoryId: "uncategorized",
  },
  {
    type: "text",
    title: "Thought category",
    text: "Each thought has a category.",
    semanticLabel: "Thought category",
    categoryId: "fact",
  },
  {
    type: "text",
    title: "Category later",
    text: "The color on the bottom right tells you what kind of thought it is, and you can group or filter by category later.",
    semanticLabel: "Category later",
    categoryId: "fact",
    style: "inline",
  },
  {
    type: "text",
    title: "Open Graph",
    text: 'You can always press the "Graph" icon on the bottom of the editor to open the selected thought in the graph.',
    semanticLabel: "Open Graph",
    categoryId: "fact",
    style: "inline",
  },
  {
    type: "li",
    title: "Build explore",
    text: "A spark — something you might try, build, or explore.",
    semanticLabel: "Build explore",
    categoryId: "hypothesis",
  },
  {
    type: "li",
    title: "Stuck broken",
    text: "Something that is stuck, broken, or in the way.",
    semanticLabel: "Stuck broken",
    categoryId: "problem",
  },
  {
    type: "li",
    title: "Find out",
    text: "Something you want to find out or decide.",
    semanticLabel: "Find out",
    categoryId: "question",
  },
  {
    type: "li",
    title: "Something to do.",
    text: "Something to do.",
    semanticLabel: "Something to do.",
    categoryId: "action",
  },
  {
    type: "li",
    title: "Known piece",
    text: "A known piece of information you want to keep.",
    semanticLabel: "Known piece",
    categoryId: "fact",
  },
  {
    type: "li",
    title: "Without deciding",
    text: "Something you noticed, without deciding what it means yet.",
    semanticLabel: "Without deciding",
    categoryId: "observation",
  },
  {
    type: "li",
    title: "Guess want",
    text: "A guess you want to test.",
    semanticLabel: "Guess want",
    categoryId: "hypothesis",
  },
  {
    type: "li",
    title: "Tool place",
    text: "A thing to keep track of — a tool, place, or object.",
    semanticLabel: "Tool place",
    categoryId: "item",
  },
  {
    type: "li",
    title: "Not sure yet.",
    text: "Not sure yet.",
    semanticLabel: "Not sure yet.",
    categoryId: "uncategorized",
  },
  {
    type: "li",
    title: "Pick category",
    text: "New thoughts start here until you pick a category.",
    semanticLabel: "Pick category",
    categoryId: "uncategorized",
  },
];
