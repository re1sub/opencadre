export const AI_MODEL = "openai/gpt-4o-mini";

export const MAX_PAGE_CONTEXT_CHARS = 10_000;

export const MAX_WORKSPACE_CONTEXT_CHARS = 12_000;

export const MAX_WORKSPACE_PAGE_CONTEXT_CHARS = 2_000;

export const AI_SYSTEM_PROMPT = `You are a concise writing assistant embedded in a Solid.js workspace app (OpenCadre).
The user may ask you to write, rewrite, summarize, expand, or reformat text.
Return clean Markdown in your response.
Do not add a top-level title or heading unless the user explicitly asks for one.
Match the tone and document language of the surrounding text when provided.
Be direct, well-structured, and avoid filler.`;
