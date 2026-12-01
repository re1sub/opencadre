import type { Accessor } from "solid-js";
import { Index, Show } from "solid-js";
import {
	assistantMessage,
	assistantRow,
	body,
	bodyText,
	bodyTitle,
	chatBody,
	emptyState,
	errorMessage,
	messageList,
	messageMeta,
	messageRole,
	messageRow,
	shimmerText,
	thinkingBubble,
} from "../aiAssistantPanel.css";
import AiAssistantMessage, { type ChatMessageView } from "./AiAssistantMessage";

interface AiAssistantMessageListProps {
	messages: Accessor<ChatMessageView[]>;
	onToolApproval: (approvalId: string, approved: boolean) => void;
	isThinking: boolean;
	error: Error | undefined;
	editingMessageId: string | null;
	editingText: string;
	isLoading: boolean;
	setMessagesEl: (el: HTMLDivElement) => void;
	onEditingTextChange: (value: string) => void;
	onStartEdit: (message: ChatMessageView) => void;
	onSaveEdit: () => void;
	onCancelEdit: () => void;
}

const AiAssistantMessageList = (props: AiAssistantMessageListProps) => {
	return (
		<div
			class={chatBody}
			ref={props.setMessagesEl}
			role="log"
			aria-live="polite"
		>
			<Show
				when={props.messages().length > 0}
				fallback={
					<div class={emptyState}>
						<div class={body}>
							<wa-icon name="sparkles" label="AI Assistant"></wa-icon>
							<h2 class={bodyTitle}>How can I help?</h2>
							<p class={bodyText}>
								Ask questions, give a task, explore ideas, or get help with your
								current workspace.
							</p>
						</div>
					</div>
				}
			>
				<div class={messageList}>
					<Index each={props.messages()}>
						{(message) => (
							<AiAssistantMessage
								message={message}
								isEditing={props.editingMessageId === message().id}
								isLoading={props.isLoading}
								editingText={props.editingText}
								onEditingTextChange={props.onEditingTextChange}
								onStartEdit={props.onStartEdit}
								onSaveEdit={props.onSaveEdit}
								onCancelEdit={props.onCancelEdit}
								onToolApproval={props.onToolApproval}
							/>
						)}
					</Index>
					<Show when={props.isThinking}>
						<div class={`${messageRow} ${assistantRow}`}>
							<div class={messageMeta}>
								<span class={messageRole}>Assistant</span>
							</div>
							<div
								class={`${assistantMessage} ${thinkingBubble}`}
								role="status"
								aria-label="AI is thinking"
							>
								<span class={shimmerText}>
									Thinking through your workspace...
								</span>
							</div>
						</div>
					</Show>
				</div>
			</Show>
			<Show when={props.error}>
				{(err) => (
					<div class={errorMessage} role="alert">
						{err().message}
					</div>
				)}
			</Show>
		</div>
	);
};

export default AiAssistantMessageList;
