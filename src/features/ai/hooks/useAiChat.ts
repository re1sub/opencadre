import type { AnyClientTool } from "@tanstack/ai/client";
import {
	fetchServerSentEvents,
	type UIMessage,
	useChat,
} from "@tanstack/ai-solid";
import {
	createEffect,
	createMemo,
	createSignal,
	onCleanup,
	untrack,
} from "solid-js";
import type {
	AiPageContext,
	AiWorkspaceContext,
	EntityContext,
} from "#/types/ai";
import { featureFlags } from "#/utils/featureFlags";
import { supabase } from "#/utils/supabase";
import { buildPageContextBlock } from "../buildPageContext";
import { buildWorkspaceContextBlock } from "../buildWorkspaceContext";

const EDGE_FUNCTION_URL = `${import.meta.env.SUPABASE_PUBLIC_URL}/functions/v1/ai-generate`;
const CONTEXT_BODY_KEY = "aiContextPrompt";
const CONTEXT_PROMPT_MAX_CHARS = 20_000;

const getSessionToken = async (): Promise<string> => {
	const { data } = await supabase.auth.getSession();
	return data.session?.access_token ?? "";
};

type AiChatContext = AiPageContext | AiWorkspaceContext;

const isWorkspaceContext = (
	context: AiChatContext,
): context is AiWorkspaceContext =>
	"kind" in context && context.kind === "workspace";

const buildContextBlock = (
	text: string,
	context: AiChatContext | undefined,
): string => {
	if (!context) return "";

	const block = isWorkspaceContext(context)
		? buildWorkspaceContextBlock(text, context)
		: buildPageContextBlock(context);

	return block.slice(0, CONTEXT_PROMPT_MAX_CHARS);
};

export interface AiChatOptions {
	entity?: EntityContext;
	context?: () => AiChatContext | undefined;
	tools?: () => AnyClientTool[] | undefined;
	initialMessages?: UIMessage[];
}

export function useAiChat(options: AiChatOptions = {}) {
	const tools = options.tools?.();

	// The chat client owns the transcript. It usually replaces the message array
	// on every update, but resumed runs and tool results can reach it through a
	// path that mutates parts in place or skips the change event. The panel then
	// keeps rendering the previous transcript until something remounts it (for
	// example the AI panel becoming a drawer on resize). Bumping this revision on
	// every stream chunk and returning a fresh array keeps the list reactive
	// whatever the client does internally.
	const [messageRevision, setMessageRevision] = createSignal(0);
	const touchMessages = () => setMessageRevision((revision) => revision + 1);

	const chat = useChat({
		...(tools && tools.length > 0 ? { tools } : {}),
		...(options.initialMessages !== undefined
			? { initialMessages: options.initialMessages }
			: {}),
		connection: fetchServerSentEvents(EDGE_FUNCTION_URL, async () => {
			if (!featureFlags.ai) {
				throw new Error("AI is disabled.");
			}
			return {
				headers: {
					Authorization: `Bearer ${await getSessionToken()}`,
				},
			};
		}),
		onChunk: () => touchMessages(),
		onFinish: async (message: UIMessage) => {
			touchMessages();
			if (!featureFlags.ai) return;

			const {
				data: { user },
			} = await supabase.auth.getUser();
			if (!user) return;
			void message;

			const { error } = await supabase.from("ai_requests").insert({
				user_id: user.id,
				page_id:
					options.entity?.type === "page"
						? options.entity.id
						: (options.entity?.pageId ?? null),
				card_id: options.entity?.type === "card" ? options.entity.id : null,
				model: "openai/gpt-4o-mini",
				tokens_used: null,
			});
			if (error) console.error("Failed to record the AI request", error);
		},
	});

	const messages = createMemo(() => {
		messageRevision();
		return [...chat.messages()];
	});

	// Last line of defence for the stale-transcript bug: some client paths write
	// to the transcript without announcing it, so neither the client's signal nor
	// a stream chunk reaches the panel. Compare a cheap signature and force a
	// re-read when it changes; reading through untrack keeps this poll from
	// re-subscribing to the transcript signal on every message update.
	const transcriptSignature = (list: UIMessage[]) =>
		list
			.map((message) => {
				const parts = message.parts
					.map((part) =>
						part.type === "text"
							? `text:${part.content.length}`
							: part.type === "tool-call"
								? `call:${part.id}:${part.state}`
								: part.type,
					)
					.join(",");
				return `${message.id}:${parts}`;
			})
			.join(">");

	createEffect(() => {
		let previous = transcriptSignature(untrack(chat.messages));
		const interval = setInterval(() => {
			if (typeof document !== "undefined" && document.hidden) return;
			const next = transcriptSignature(untrack(chat.messages));
			if (next === previous) return;
			previous = next;
			touchMessages();
		}, 400);
		onCleanup(() => clearInterval(interval));
	});

	const send = (text: string) => {
		// Bulletproof cleanup: If the client was left in an interrupted state
		// (e.g. from a tool execution whose continuation stream was interrupted or aborted),
		// reset it so the user's message is never blocked by pending interrupts.
		chat.stop();

		const contextBlock = buildContextBlock(text, options.context?.());
		if (!contextBlock) return chat.sendMessage(text);

		return chat.sendMessage(text, {
			body: { [CONTEXT_BODY_KEY]: contextBlock },
		});
	};

	// Tracks tool-call IDs already handled by the recovery effect so each
	// path (Race A and Race B) is triggered at most once per tool call.
	const recoveredToolCalls = new Set<string>();
	// Assistant message ids whose stuck interrupt batch was already cancelled,
	// so the recovery never cancels the same batch twice.
	const cancelledToolBatches = new Set<string>();

	// The browser executes a client tool as soon as its arguments are complete,
	// but the run's interrupt descriptor only arrives with the run's final
	// event. The client continues the run itself in most cases; these are the
	// cases where it gets stuck and the user had to send another message to
	// nudge the assistant:
	//
	// Race A – descriptor arrived AFTER the tool finished:
	//   pendingInterrupts > 0 and all tool-call parts are terminal
	//   ("complete" or "error"). Re-reporting the result via addToolResult()
	//   resolves the matching interrupt item.
	//
	// Race B – descriptor has NOT arrived yet (or the interrupt path is not
	//   used at all): pendingInterrupts === 0 and tool-call parts are terminal.
	//   Re-report the result so the client can trigger the legacy server
	//   continuation.
	//
	// Race C – the batch never submits: the server announced an interrupt for a
	//   tool call the client never reported (for example a tool that errored
	//   while streaming, or a duplicate/mismatched descriptor). The interrupt
	//   manager keeps at least one item unresolved, `maybeSubmit()` never
	//   fires, and `checkForContinuation()` refuses to continue while anything
	//   is pending, so the run sits idle forever. Cancelling the remaining
	//   items lets the server continue with the cancellation instead of
	//   leaving the chat hanging.
	//
	// "terminal" means the tool finished executing, whether successfully
	// ("complete") or with an error ("error") — both unblock the interrupt.
	//
	// The work is deferred to a macrotask so the client can drain its own
	// post-stream continuation actions first; running synchronously on the
	// isLoading edge lost that race. Both sets guard against loops because the
	// component re-renders on every one of these signals.
	createEffect(() => {
		if (chat.isLoading() || chat.resuming()) return;

		const messages = chat.messages();
		const last = messages[messages.length - 1];
		if (last?.role !== "assistant") return;

		const toolCalls = last.parts.flatMap((part) =>
			part.type === "tool-call" ? [part] : [],
		);
		if (toolCalls.length === 0) return;

		// A tool waiting for the user's approval is not stuck: the user has to
		// decide, so leave the batch alone.
		if (toolCalls.some((part) => part.state === "approval-requested")) return;

		const isTerminal = (state: string) =>
			state === "complete" || state === "error";
		if (!toolCalls.every((part) => isTerminal(part.state))) return;

		const unrecovered = toolCalls.filter(
			(part) => !recoveredToolCalls.has(part.id),
		);
		const hasText = last.parts.some(
			(part) => part.type === "text" && part.content.trim(),
		);
		const hasPendingInterrupts = chat.pendingInterrupts().length > 0;
		const canCancelBatch =
			hasPendingInterrupts && !cancelledToolBatches.has(last.id);

		if (unrecovered.length === 0 && !canCancelBatch) return;

		const timer = setTimeout(async () => {
			if (chat.isLoading() || chat.resuming()) return;

			for (const part of unrecovered) recoveredToolCalls.add(part.id);

			// A message that already answered the user does not need its results
			// reported again, but it can still be carrying a stuck batch.
			if (!hasText) {
				for (const part of unrecovered) {
					try {
						await chat.addToolResult({
							toolCallId: part.id,
							tool: part.name,
							output: part.output,
							state:
								part.state === "error" ? "output-error" : "output-available",
						});
					} catch {
						// A stale tool call must not break the recovery for the others.
					}
				}
			}

			if (chat.isLoading() || chat.resuming()) return;

			const stillPending = chat.pendingInterrupts().length > 0;
			if (!stillPending || cancelledToolBatches.has(last.id)) return;

			cancelledToolBatches.add(last.id);
			try {
				chat.cancelInterrupts();
			} catch {
				// Nothing else can unblock a batch that refuses to submit.
			}
		}, 80);

		onCleanup(() => clearTimeout(timer));
	});

	return { ...chat, messages, send };
}
