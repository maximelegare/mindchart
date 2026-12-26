export const GENERATED_NOTE_JSON_SCHEMA = {
  type: "object",
  properties: {
    title: {
      type: "string",
      description: "4-10 word title summarizing the transcription",
    },
    summary: {
      type: "string",
      description:
        "Free-form notes covering every distinct idea from the transcription. Paragraphs, line breaks, and bullets are all fine.",
    },
  },
  required: ["title", "summary"],
  additionalProperties: false,
};
