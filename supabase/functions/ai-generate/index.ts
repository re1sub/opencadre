import { withSupabase } from "npm:@supabase/server@1";
import {
	chat,
	chatParamsFromRequest,
	toServerSentEventsResponse,
} from "npm:@tanstack/ai@0.52.1";
import { createOpenRouterText } from "npm:@tanstack/ai-openrouter@0.19.6";

const SYSTEM_PROMPT = `You are a writing assistant for OpenCadre. 
Your sole purpose is to output the requested text content.

CRITICAL INSTRUCTIONS:
- You must output ONLY the requested text content in clean Markdown.
- ABSOLUTELY NO greetings (e.g., "Sure", "Certainly", "Here is").
- ABSOLUTELY NO conversational fillers, meta-commentary, or closing remarks.
- Begin the response directly with the requested content.
- Do not provide explanations unless explicitly asked.`;

const MODEL = "openai/gpt-4o-mini";

const CORS_HEADERS = {
	"Access-Control-Allow-Origin": "*",
	"Access-Control-Allow-Headers":
		"authorization, x-client-info, apikey, content-type, x-retry-count, traceparent, tracestate, baggage, x-run-id",
	"Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
};

export default {
	fetch: withSupabase(
		{ auth: "user", cors: { headers: CORS_HEADERS } },
		async (req, _ctx) => {
			const apiKey = Deno.env.get("OPENROUTER_API_KEY");
			if (!apiKey) {
				return Response.json(
					{ error: "Missing OpenRouter API key" },
					{ status: 500 },
				);
			}

			const params = await chatParamsFromRequest(req);

			const stream = chat({
				threadId: params.threadId,
				adapter: createOpenRouterText(MODEL, apiKey, {
					appTitle: "OpenCadre",
				}),
				messages: [
					{
						id: crypto.randomUUID(),
						role: "system",
						parts: [{ type: "text", content: SYSTEM_PROMPT }],
					},
					...params.messages,
				],
				modelOptions: { maxCompletionTokens: 2000 },
			});

			const res = toServerSentEventsResponse(stream);
			return new Response(res.body, {
				status: res.status,
				statusText: res.statusText,
				headers: res.headers,
			});
		},
	),
};
