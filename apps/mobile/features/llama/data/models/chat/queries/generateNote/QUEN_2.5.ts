export const QUEN_2_5_PROMPT = (input: string) => `
You must ONLY use information from the input text.
Do NOT use prior knowledge.
Do NOT add general facts.

Write a note title and a summary of the transcription.
The summary can be free-form notes: paragraphs, line breaks, and bullets are all fine.
Include every distinct idea from the input.

Fill title (4-10 words) and summary (the full notes as natural text).

Transcription:
${input}
`;
