import type { AnyClientTool } from "@tanstack/ai/client";
import type { UIMessage } from "@tanstack/ai-solid";
import {
	createEffect,
	createMemo,
	createSignal,
	onCleanup,
	Show,
} from "solid-js";
import { useAiChat } from "#/features/ai/hooks/useAiChat";
import type { AiWorkspaceContext } from "#/types/ai";
import { featureFlags } from "#/utils/featureFlags";
import AiAssistantComposer from "./AiAssistantComposer";
import type { ChatMessageView } from "./AiAssistantMessage";
import AiAssistantMessageList from "./AiAssistantMessageList";
import type { ToolCallView } from "./AiToolCall";

export interface AiChatController {
	newChat: () => void;
}

interface AiAssistantChatProps {
	tools?: AnyClientTool[];
	context?: () => AiWorkspaceContext | undefined;
	includeContext: boolean;
	onIncludeContextChange: (checked: boolean) => void;
	isOpen: boolean;
	initialMessages: UIMessage[];
	onMessagesChange: (messages: UIMessage[]) => void;
	onController: (controller: AiChatController | null) => void;
}

const messageText = (message: UIMessage) =>
	message.parts
		.flatMap((part) => (part.type === "text" ? [part.content] : []))
		.join("");

const messageToolCalls = (message: UIMessage): ToolCallView[] =>
	message.parts.flatMap((part) => {
		if (part.type !== "tool-call") return [];
		return [
			{
				id: part.id,
				name: part.name,
				state: part.state,
				input: part.input,
				output: part.output,
				...(part.approval
					? {
							approvalId: part.approval.id,
							approved: part.approval.approved,
						}
					: {}),
			},
		];
	});

const messageThinking = (message: UIMessage): string =>
	message.parts
		.flatMap((part) => (part.type === "thinking" ? [part.content] : []))
		.join("\n")
		.trim();

const AiAssistantChat = (props: AiAssistantChatProps) => {
	let messagesEl: HTMLDivElement | undefined;

	const [prompt, setPrompt] = createSignal("");
	const [editingMessageId, setEditingMessageId] = createSignal<string | null>(
		null,
	);
	const [editingText, setEditingText] = createSignal("");

	const {
		messages,
		send,
		isLoading,
		clear,
		error,
		stop,
		setMessages,
		addToolApprovalResponse,
	} = useAiChat({
		...(props.context
			? {
					context: () => (props.includeContext ? props.context?.() : undefined),
				}
			: {}),
		...(props.tools && props.tools.length > 0
			? { tools: () => props.tools }
			: {}),
		initialMessages: props.initialMessages,
	});

	const visibleMessages = createMemo<ChatMessageView[]>(() =>
		messages()
			.filter((message) => message.role !== "system")
			.map((message) => ({
				id: message.id,
				role: message.role,
				text: messageText(message),
				toolCalls: messageToolCalls(message),
				thinking: messageThinking(message),
			})),
	);

	const handleToolApproval = (approvalId: string, approved: boolean) => {
		void addToolApprovalResponse?.({ id: approvalId, approved });
	};

	const isThinking = () => {
		if (!isLoading()) return false;

		const currentMessages = visibleMessages();
		let lastUserIndex = -1;
		for (let index = currentMessages.length - 1; index >= 0; index--) {
			if (currentMessages[index].role === "user") {
				lastUserIndex = index;
				break;
			}
		}

		const reply = currentMessages
			.slice(lastUserIndex + 1)
			.find((message) => message.role === "assistant");
		return !reply?.text && !reply?.toolCalls?.length && !reply?.thinking;
	};

	const cancelEdit = () => {
		setEditingMessageId(null);
		setEditingText("");
	};

	const startEdit = (message: ChatMessageView) => {
		if (message.role !== "user" || isLoading()) return;
		setEditingMessageId(message.id);
		setEditingText(message.text);
	};

	const saveEdit = () => {
		const id = editingMessageId();
		const text = editingText().trim();
		if (!id || !text || isLoading() || !featureFlags.ai) return;

		const current = messages();
		const index = current.findIndex((message) => message.id === id);
		if (index === -1) {
			cancelEdit();
			return;
		}

		setMessages(current.slice(0, index));
		cancelEdit();
		void send(text);
	};

	const newChat = () => {
		if (isLoading()) stop();
		clear();
		setPrompt("");
		cancelEdit();
	};

	createEffect(() => {
		props.onMessagesChange(messages());
	});

	onCleanup(() => {
		props.onMessagesChange(messages());
	});

	createEffect(() => {
		props.onController({ newChat });
	});

	onCleanup(() => {
		props.onController(null);
	});

	createEffect(() => {
		if (!props.isOpen) cancelEdit();
	});

	// Follow the newest content, including a reply that arrives after a tool
	// call. The second pass runs after layout because a just-mounted
	// MarkdownView (or an expanded activity block) grows the list after the
	// first write, which would leave the new bubble below the fold.
	const scrollToLatest = () => {
		if (!messagesEl) return;
		messagesEl.scrollTop = messagesEl.scrollHeight;
		requestAnimationFrame(() => {
			if (!messagesEl) return;
			messagesEl.scrollTop = messagesEl.scrollHeight;
		});
	};

	createEffect(() => {
		visibleMessages();
		editingMessageId();
		isLoading();
		isThinking();
		queueMicrotask(scrollToLatest);
	});

	// A turn that ended on tool calls with no answer is the one case the panel
	// cannot recover on its own; offer to continue it instead of making the user
	// nudge the assistant with an unrelated message.
	const canContinue = () => {
		if (isLoading() || !featureFlags.ai) return false;
		const list = visibleMessages();
		const last = list[list.length - 1];
		if (last?.role !== "assistant") return false;
		if (last.text.trim() || last.thinking) return false;
		const toolCalls = last.toolCalls ?? [];
		if (toolCalls.length === 0) return false;
		return toolCalls.every(
			(tool) => tool.state === "complete" || tool.state === "error",
		);
	};

	const handleContinue = () => {
		if (!canContinue()) return;
		void send("Continue");
	};

	const handleSend = () => {
		if (!featureFlags.ai) return;

		const text = prompt().trim();
		if (!text || isLoading()) return;

		void send(text);
		setPrompt("");
	};

	return (
		<>
			<AiAssistantMessageList
				messages={visibleMessages}
				isThinking={isThinking()}
				error={error()}
				editingMessageId={editingMessageId()}
				editingText={editingText()}
				isLoading={isLoading()}
				onToolApproval={handleToolApproval}
				setMessagesEl={(el) => {
					messagesEl = el;
				}}
				onEditingTextChange={setEditingText}
				onStartEdit={startEdit}
				onSaveEdit={saveEdit}
				onCancelEdit={cancelEdit}
			/>
			<Show when={canContinue()}>
				<div
					style={{
						display: "flex",
						"justify-content": "center",
						padding: "0 var(--wa-space-m) var(--wa-space-s)",
					}}
				>
					<wa-button
						type="button"
						size="s"
						variant="neutral"
						appearance="outlined"
						onClick={handleContinue}
					>
						<wa-icon slot="start" name="circle-play"></wa-icon>
						Continue
					</wa-button>
				</div>
			</Show>
			<AiAssistantComposer
				prompt={prompt()}
				onPromptChange={setPrompt}
				onSend={handleSend}
				isLoading={isLoading()}
				showContext={Boolean(props.context)}
				includeContext={props.includeContext}
				onIncludeContextChange={props.onIncludeContextChange}
			/>
		</>
	);
};

export default AiAssistantChat;
