import type WaTextarea from "@awesome.me/webawesome/dist/components/textarea/textarea.js";
import type { Accessor } from "solid-js";
import { createEffect, createSignal, For, Show } from "solid-js";
import MarkdownView from "#/features/markdown/components/MarkdownView";
import {
	assistantMessage,
	assistantRow,
	copyButton,
	editActions,
	editMessage,
	editTextarea,
	editWarning,
	messageActions,
	messageMeta,
	messageRole,
	messageRow,
	shimmerText,
	thinkingBlock,
	thinkingChevron,
	thinkingDetails,
	thinkingText,
	thinkingToggle,
	toolCalls,
	userMessage,
	userRow,
} from "../aiAssistantPanel.css";
import AiAssistantCopyButton from "./AiAssistantCopyButton";
import AiAssistantIconButton from "./AiAssistantIconButton";
import AiToolCall, {
	isPendingApproval,
	type ToolCallView,
	toolLabel,
} from "./AiToolCall";

export interface ChatMessageView {
	id: string;
	role: "user" | "assistant" | "system";
	text: string;
	toolCalls?: ToolCallView[];
	thinking?: string;
}

interface AiAssistantMessageProps {
	message: Accessor<ChatMessageView>;
	isEditing: boolean;
	isLoading: boolean;
	editingText: string;
	onEditingTextChange: (value: string) => void;
	onStartEdit: (message: ChatMessageView) => void;
	onSaveEdit: () => void;
	onCancelEdit: () => void;
	onToolApproval?: (approvalId: string, approved: boolean) => void;
}

const AiAssistantMessage = (props: AiAssistantMessageProps) => {
	const message = () => props.message();
	const isUser = () => message().role === "user";
	const hasText = () => Boolean(message().text);
	const messageToolCalls = () => message().toolCalls ?? [];
	const thinking = () => message().thinking ?? "";
	const [thinkingOpen, setThinkingOpen] = createSignal(false);
	const hasActivity = () =>
		Boolean(thinking()) || messageToolCalls().length > 0;
	const isActive = () => {
		const running = messageToolCalls().some(
			(tool) =>
				tool.state !== "complete" &&
				tool.state !== "error" &&
				tool.state !== "approval-requested" &&
				tool.state !== "approval-responded",
		);
		if (running) return true;
		return props.isLoading && hasActivity() && !hasText();
	};

	// The disclosure holds tool steps and reasoning, so its label names them
	// instead of claiming the assistant is still thinking.
	const activityLabel = () => {
		const calls = messageToolCalls();
		const labels = calls.map(toolLabel);
		if (calls.some(isPendingApproval)) return "Waiting for approval";
		if (isActive()) return calls.length > 0 ? "Working…" : "Thinking…";

		const summary =
			labels.length === 0
				? ""
				: labels.length === 1
					? labels[0]
					: `${labels.length} tool calls`;
		if (!thinking()) return summary;
		return summary ? `${summary} · reasoning` : "Reasoning";
	};

	// An approval needs a click, so the steps open themselves when one appears.
	createEffect(() => {
		if (messageToolCalls().some(isPendingApproval)) setThinkingOpen(true);
	});

	return (
		<div class={`${messageRow} ${isUser() ? userRow : assistantRow}`}>
			<div class={messageMeta}>
				<span class={messageRole}>{isUser() ? "You" : "Assistant"}</span>
			</div>
			<Show
				when={isUser()}
				fallback={
					<>
						<Show when={hasActivity()}>
							<div class={thinkingBlock}>
								<button
									type="button"
									class={thinkingToggle}
									aria-expanded={thinkingOpen()}
									onClick={() => setThinkingOpen((open) => !open)}
								>
									<wa-icon
										class={thinkingChevron}
										name={thinkingOpen() ? "chevron-down" : "chevron-right"}
									></wa-icon>
									<span class={isActive() ? shimmerText : undefined}>
										{activityLabel()}
									</span>
								</button>
								<Show when={thinkingOpen()}>
									<div class={thinkingDetails}>
										<Show when={thinking()}>
											{(text) => <p class={thinkingText}>{text()}</p>}
										</Show>
										<Show when={messageToolCalls().length > 0}>
											<div class={toolCalls}>
												<For each={messageToolCalls()}>
													{(tool) => (
														<AiToolCall
															tool={tool}
															onApprove={props.onToolApproval}
														/>
													)}
												</For>
											</div>
										</Show>
									</div>
								</Show>
							</div>
						</Show>
						<Show when={hasText()}>
							<div class={assistantMessage}>
								<MarkdownView text={message().text} />
							</div>
						</Show>
						<Show when={hasText() && !props.isEditing}>
							<AiAssistantCopyButton
								value={message().text}
								copyLabel="Copy response"
								successLabel="Response copied"
							/>
						</Show>
					</>
				}
			>
				<Show
					when={props.isEditing}
					fallback={
						<>
							<div class={userMessage}>
								<MarkdownView text={message().text} />
							</div>
							<Show when={hasText()}>
								<div class={messageActions}>
									<AiAssistantCopyButton
										value={message().text}
										copyLabel="Copy message"
										successLabel="Message copied"
									/>
									<AiAssistantIconButton
										size="s"
										class={copyButton}
										name="pencil"
										ariaLabel="Edit message"
										disabled={props.isLoading}
										onClick={() => props.onStartEdit(message())}
									/>
								</div>
							</Show>
						</>
					}
				>
					<div class={`${userMessage} ${editMessage}`}>
						<wa-textarea
							ref={(el: WaTextarea) => {
								const updateComplete = (
									el as WaTextarea & { updateComplete?: Promise<unknown> }
								).updateComplete;
								if (!updateComplete) {
									el.focus();
									return;
								}
								void updateComplete.then(() => {
									if (el.isConnected) el.focus();
								});
							}}
							class={editTextarea}
							value={props.editingText}
							rows={4}
							resize="none"
							aria-label="Edit message"
							onInput={(e) =>
								props.onEditingTextChange(
									(e.currentTarget as HTMLElement & { value: string }).value,
								)
							}
							onKeyDown={(e) => {
								if (e.key === "Escape") {
									e.preventDefault();
									props.onCancelEdit();
									return;
								}
								if (e.key === "Enter" && !e.shiftKey) {
									e.preventDefault();
									props.onSaveEdit();
								}
							}}
						></wa-textarea>
						<p class={editWarning}>
							Saving this edit removes all messages below it and resends the
							edited prompt.
						</p>
						<div class={editActions}>
							<wa-button
								type="button"
								variant="brand"
								appearance="filled"
								size="s"
								onClick={props.onSaveEdit}
							>
								Update
							</wa-button>
							<wa-button
								type="button"
								variant="neutral"
								appearance="outlined"
								size="s"
								onClick={props.onCancelEdit}
							>
								Cancel
							</wa-button>
						</div>
					</div>
				</Show>
			</Show>
		</div>
	);
};

export default AiAssistantMessage;
