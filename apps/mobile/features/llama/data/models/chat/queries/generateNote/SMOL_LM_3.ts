export const SMOL_LM_3_PROMPT = (input: string) => `
You are a note extraction assistant.

Fill title (4-10 words) and summary (free-form notes covering every distinct idea).
Do not omit details.

Transcription:
${input}
`;
