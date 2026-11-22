export const QWEN_3_PROMPT = (input: string) => `
/no_think
You must ONLY use information from the input text.
Do NOT use prior knowledge.
Do NOT add general facts.

Write a note title and a summary of the transcription.
The summary can be free-form notes: paragraphs, line breaks, and bullets are all fine.
Include every distinct idea, fact, event, decision, example, and detail from the input.
Do NOT omit details just to stay short.

Fill title (4-10 words) and summary (the full notes as natural text).

Transcription:
${input}
`;
