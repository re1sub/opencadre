import { fireEvent, render } from "@solidjs/testing-library";
import type { UIMessage } from "@tanstack/ai-solid";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { WorkspaceToolsContext } from "#/features/ai/tools/createWorkspaceTools";
import { workspaceToolDefinitions } from "#/features/ai/tools/definitions";

vi.mock("#/utils/supabase", () => ({
	supabase: {},
}));

import type { AiWorkspaceContext } from "#/types/ai";
import AiAssistantPanel from "./AiAssistantPanel";

const assistantState = vi.hoisted(() => ({
	close: vi.fn(),
	setOpen: undefined as undefined | ((value: boolean) => void),
}));

const chatState = vi.hoisted(() => ({
	addToolApprovalResponse: vi.fn(),
	clear: vi.fn(),
	isLoading: false,
	messages: [] as UIMessage[],
	options: undefined as
		| { context?: () => unknown; tools?: () => Array<{ name: string }> }
		| undefined,
	send: vi.fn(),
	setMessages: undefined as undefined | ((messages: UIMessage[]) => void),
	setMessagesCalls: [] as UIMessage[][],
	stop: vi.fn(),
}));

vi.mock("#/features/ai/hooks/useAiChat", async () => {
	const { createSignal } = await import("solid-js");

	return {
		useAiChat: (options: {
			context?: () => unknown;
			tools?: () => Array<{ name: string }>;
		}) => {
			const [messages, setMessages] = createSignal(chatState.messages);
			const setTrackedMessages = (next: UIMessage[]) => {
				chatState.setMessagesCalls.push(next);
				setMessages(next);
			};
			chatState.options = options;
			chatState.setMessages = setTrackedMessages;

			return {
				addToolApprovalResponse: async (response: {
					id: string;
					approved: boolean;
				}) => {
					chatState.addToolApprovalResponse(response);
				},
				clear: () => {
					chatState.clear();
					setTrackedMessages([]);
				},
				error: () => undefined,
				isLoading: () => chatState.isLoading,
				messages,
				send: (text: string) => {
					chatState.send(text);
					setTrackedMessages([
						...messages(),
						textMessage(
							`sent-${chatState.send.mock.calls.length}`,
							"user",
							text,
						),
					]);
				},
				setMessages: setTrackedMessages,
				stop: () => chatState.stop(),
			};
		},
	};
});

vi.mock("#/features/markdown/components/MarkdownView", () => ({
	default: (props: { text: string }) => <div data-markdown>{props.text}</div>,
}));

vi.mock("../hooks/useAiAssistant", async () => {
	const { createSignal } = await import("solid-js");
	const [isOpen, setOpen] = createSignal(true);
	assistantState.setOpen = setOpen;

	return {
		useAiAssistant: () => ({ close: assistantState.close, isOpen }),
	};
});

vi.mock("../hooks/useAiSidebarResize", () => ({
	useAiSidebarResize: () => ({
		maxWidth: () => 560,
		minWidth: () => 280,
		onResizeKeyDown: () => {},
		onResizePointerDown: () => {},
		width: () => 340,
	}),
}));

vi.mock("./aiAssistantPanel.css", () => ({
	aiDrawer: "aiDrawer",
	aiSidebarResizer: "aiSidebarResizer",
	assistantMessage: "assistantMessage",
	assistantRow: "assistantRow",
	body: "body",
	bodyText: "bodyText",
	bodyTitle: "bodyTitle",
	chatBody: "chatBody",
	composerBox: "composerBox",
	composerFooter: "composerFooter",
	composerInput: "composerInput",
	composerTextarea: "composerTextarea",
	contextToggle: "contextToggle",
	copyButton: "copyButton",
	disclaimer: "disclaimer",
	editActions: "editActions",
	editMessage: "editMessage",
	editTextarea: "editTextarea",
	editWarning: "editWarning",
	emptyState: "emptyState",
	errorMessage: "errorMessage",
	header: "header",
	headerActions: "headerActions",
	headerTitle: "headerTitle",
	messageActions: "messageActions",
	messageList: "messageList",
	messageMeta: "messageMeta",
	messageRole: "messageRole",
	messageRow: "messageRow",
	panel: "panel",
	panelClosed: "panelClosed",
	sendButton: "sendButton",
	sendingText: "sendingText",
	shimmerText: "shimmerText",
	thinkingBlock: "thinkingBlock",
	thinkingBubble: "thinkingBubble",
	thinkingDetails: "thinkingDetails",
	thinkingText: "thinkingText",
	thinkingChevron: "thinkingChevron",
	thinkingToggle: "thinkingToggle",
	toolApprovalActions: "toolApprovalActions",
	toolCall: "toolCall",
	toolCallLabel: "toolCallLabel",
	toolCallRow: "toolCallRow",
	toolCallState: "toolCallState",
	toolCalls: "toolCalls",
	userMessage: "userMessage",
	userRow: "userRow",
}));

const textMessage = (
	id: string,
	role: UIMessage["role"],
	content: string,
): UIMessage => ({
	id,
	role,
	parts: [{ type: "text", content }],
});

const isDisabled = (el: Element) =>
	el.hasAttribute("disabled") ||
	Boolean((el as HTMLElement & { disabled?: boolean }).disabled);

const workspaceContext = (): AiWorkspaceContext => ({
	kind: "workspace",
	workspaceName: "Test workspace",
	pages: [
		{
			id: "page-1",
			title: "Test page",
			kind: "markdown",
			content: "Secret text",
		},
	],
});

const toolContext = (): WorkspaceToolsContext => ({
	workspaceId: () => "workspace-1",
	pages: () => [],
	activePageId: () => null,
	vault: {} as WorkspaceToolsContext["vault"],
	tags: () => [],
	members: () => [],
	addPage: async () => undefined,
	reorderPage: async () => {},
	openPage: () => {},
	renamePage: async () => {},
	deletePage: async () => {},
});

const renderPanel = (
	context?: () => AiWorkspaceContext | undefined,
	tools?: () => WorkspaceToolsContext,
) => render(() => <AiAssistantPanel context={context} toolContext={tools} />);

beforeEach(() => {
	assistantState.close.mockClear();
	chatState.addToolApprovalResponse.mockClear();
	assistantState.setOpen?.(true);
	chatState.clear.mockClear();
	chatState.isLoading = false;
	chatState.messages = [];
	chatState.options = undefined;
	chatState.send.mockClear();
	chatState.setMessages = undefined;
	chatState.setMessagesCalls = [];
	chatState.stop.mockClear();
	localStorage.clear();
});

describe("AiAssistantPanel", () => {
	it("sends a prompt and renders the conversation", () => {
		const { container } = renderPanel();
		const textarea = container.querySelector("wa-textarea") as HTMLElement & {
			value: string;
		};
		const sendButton = container.querySelector(
			'wa-button[aria-label="Send prompt"]',
		) as Element;

		expect(sendButton.closest(".composerInput")).not.toBeNull();
		expect(isDisabled(sendButton)).toBe(true);

		textarea.value = "Write a summary";
		fireEvent.input(textarea);
		expect(isDisabled(sendButton)).toBe(false);

		fireEvent.click(sendButton);
		expect(chatState.send).toHaveBeenCalledWith("Write a summary");

		chatState.setMessages?.([
			textMessage("1", "user", "Write a summary"),
			textMessage("2", "assistant", "Summary ready"),
		]);
		expect(container.textContent).toContain("Write a summary");
		expect(container.textContent).toContain("Summary ready");
	});

	it("clears the conversation with the new chat action", () => {
		const { container } = renderPanel();
		chatState.setMessages?.([textMessage("1", "user", "Write a summary")]);

		const newChatButton = container.querySelector(
			'wa-button[aria-label="Start new chat"]',
		) as Element;
		fireEvent.click(newChatButton);

		expect(chatState.clear).toHaveBeenCalled();
		expect(container.textContent).not.toContain("Write a summary");
	});

	it("keeps workspace context opt-in", () => {
		const { container } = renderPanel(workspaceContext);

		expect(chatState.options?.context?.()).toBeUndefined();
		expect(container.textContent).toContain("Include workspace context");

		const checkbox = container.querySelector("wa-checkbox") as HTMLElement & {
			checked: boolean;
		};
		checkbox.checked = true;
		fireEvent.change(checkbox, { target: { checked: true } });

		expect(chatState.options?.context?.()).toEqual(workspaceContext());
	});

	it("resets workspace context consent when the panel closes", () => {
		const { container } = renderPanel(workspaceContext);
		const checkbox = container.querySelector("wa-checkbox") as HTMLElement & {
			checked: boolean;
		};
		checkbox.checked = true;
		fireEvent.change(checkbox, { target: { checked: true } });

		expect(chatState.options?.context?.()).toEqual(workspaceContext());

		assistantState.setOpen?.(false);

		expect(chatState.options?.context?.()).toBeUndefined();
	});

	it("renders streamed assistant text as it changes", () => {
		const { container } = renderPanel();
		const assistant = textMessage("2", "assistant", "");
		const messages = [textMessage("1", "user", "Question"), assistant];
		chatState.setMessages?.(messages);

		(assistant.parts[0] as { type: "text"; content: string }).content =
			"Partial answer";
		chatState.setMessages?.([...messages]);
		expect(container.textContent).toContain("Partial answer");

		(assistant.parts[0] as { type: "text"; content: string }).content =
			"Final answer";
		chatState.setMessages?.([...messages]);
		expect(container.textContent).toContain("Final answer");
		expect(container.textContent).not.toContain("Partial answer");
	});

	it("offers to continue a turn that ended on tool calls without an answer", () => {
		const { container } = renderPanel();
		chatState.setMessages?.([
			textMessage("1", "user", "Create a card"),
			{
				id: "2",
				role: "assistant",
				parts: [
					{
						type: "tool-call",
						id: "call-1",
						name: "create_card",
						state: "complete",
						input: { title: "test" },
						output: { ok: true },
					},
				],
			} as UIMessage,
		]);

		const continueButton = Array.from(
			container.querySelectorAll("wa-button"),
		).find((button) => button.textContent?.includes("Continue"));
		expect(continueButton).toBeDefined();

		fireEvent.click(continueButton as Element);
		expect(chatState.send).toHaveBeenCalledWith("Continue");
	});

	it("offers a copy button for assistant responses", () => {
		const { container } = renderPanel();
		chatState.setMessages?.([textMessage("2", "assistant", "Summary ready")]);

		const copyButton = container.querySelector("wa-copy-button") as
			| (HTMLElement & { value?: string })
			| null;
		expect(copyButton).not.toBeNull();
		expect(copyButton?.value ?? copyButton?.getAttribute("value")).toBe(
			"Summary ready",
		);
		expect(copyButton?.getAttribute("copy-label")).toBe("Copy response");
	});

	it("shows the shimmering thinking bubble while waiting for a reply", () => {
		const { container } = renderPanel();
		chatState.isLoading = true;
		chatState.setMessages?.([textMessage("1", "user", "Question")]);

		expect(container.querySelector('[role="status"]')).not.toBeNull();
		expect(container.textContent).toContain(
			"Thinking through your workspace...",
		);

		chatState.setMessages?.([
			textMessage("1", "user", "Question"),
			textMessage("2", "assistant", "Answer"),
		]);
		expect(container.textContent).not.toContain(
			"Thinking through your workspace...",
		);
	});

	it("renders both roles as markdown and gives user messages copy and edit actions", () => {
		const { container } = renderPanel();
		chatState.setMessages?.([
			textMessage("1", "user", "**My question**"),
			textMessage("2", "assistant", "**Answer**"),
		]);

		expect(container.querySelectorAll("[data-markdown]")).toHaveLength(2);

		const userRow = container.querySelector(".userRow") as HTMLElement;
		const userMessageEl = userRow.querySelector(".userMessage");
		const userActions = userRow.querySelector(".messageActions");
		const copyButton = userActions?.querySelector("wa-copy-button") as
			| (HTMLElement & { value?: string })
			| undefined;

		expect(userMessageEl?.nextElementSibling).toBe(userActions);
		expect(userRow.querySelector(".messageMeta wa-copy-button")).toBeNull();
		expect(copyButton?.value ?? copyButton?.getAttribute("value")).toBe(
			"**My question**",
		);
		expect(copyButton?.getAttribute("copy-label")).toBe("Copy message");
		expect(
			userActions?.querySelector('wa-button[aria-label="Edit message"]'),
		).not.toBeNull();
	});

	it("resends the edited prompt and removes later messages from history", () => {
		const { container } = renderPanel();
		chatState.setMessages?.([
			textMessage("1", "user", "Old question"),
			textMessage("2", "assistant", "Old answer"),
			textMessage("3", "user", "Later question"),
		]);

		const editButton = container.querySelector(
			'wa-button[aria-label="Edit message"]',
		) as HTMLElement;
		fireEvent.click(editButton);

		expect(container.textContent).toContain(
			"Saving this edit removes all messages below it and resends the edited prompt.",
		);
		const textarea = container.querySelector(
			'wa-textarea[aria-label="Edit message"]',
		) as HTMLElement & { value: string };
		expect(textarea.value ?? textarea.getAttribute("value")).toBe(
			"Old question",
		);

		textarea.value = "New question";
		fireEvent.input(textarea);

		const saveButton = Array.from(container.querySelectorAll("wa-button")).find(
			(button) => button.textContent?.trim() === "Update",
		) as HTMLElement;
		fireEvent.click(saveButton);

		expect(chatState.send).toHaveBeenCalledWith("New question");
		expect(chatState.setMessagesCalls).toContainEqual([]);
		expect(container.textContent).toContain("New question");
		expect(container.textContent).not.toContain("Old question");
		expect(container.textContent).not.toContain("Old answer");
		expect(container.textContent).not.toContain("Later question");
		expect(container.textContent).not.toContain(
			"Saving this edit removes all messages below it and resends the edited prompt.",
		);
	});

	it("sends only the visible request when workspace context is enabled", () => {
		const { container } = renderPanel(workspaceContext);
		const checkbox = container.querySelector("wa-checkbox") as HTMLElement & {
			checked: boolean;
		};
		checkbox.checked = true;
		fireEvent.change(checkbox, { target: { checked: true } });

		const textarea = container.querySelector("wa-textarea") as HTMLElement & {
			value: string;
		};
		textarea.value = "What's the current page talking about?";
		fireEvent.input(textarea);

		const sendButton = container.querySelector(
			'wa-button[aria-label="Send prompt"]',
		) as HTMLElement;
		fireEvent.click(sendButton);

		expect(chatState.send).toHaveBeenCalledWith(
			"What's the current page talking about?",
		);

		chatState.setMessages?.([
			textMessage("1", "user", chatState.send.mock.calls[0][0] as string),
		]);
		expect(container.textContent).toContain(
			"What's the current page talking about?",
		);
		expect(container.textContent).not.toContain("<workspace_context>");
	});

	it("registers workspace tools only while context sharing is on", () => {
		const { container } = renderPanel(workspaceContext, toolContext);

		expect(chatState.options?.tools).toBeUndefined();

		const toggle = (checked: boolean) => {
			const checkbox = container.querySelector("wa-checkbox") as HTMLElement & {
				checked: boolean;
			};
			checkbox.checked = checked;
			fireEvent.change(checkbox, { target: { checked } });
		};

		toggle(true);
		const enabledTools = chatState.options?.tools?.() ?? [];
		expect(enabledTools.length).toBe(workspaceToolDefinitions.length);
		expect(enabledTools.map((tool) => tool.name)).toContain("search_workspace");

		toggle(false);
		expect(chatState.options?.tools).toBeUndefined();
	});

	it("keeps tool activity behind a Thinking toggle without raw payloads", () => {
		const parts = [
			{
				type: "tool-call",
				id: "call-1",
				name: "search_workspace",
				arguments: '{"query":"Treebeard"}',
				input: { query: "Treebeard" },
				state: "input-streaming",
			},
			{
				type: "tool-call",
				id: "call-2",
				name: "read_page",
				arguments: '{"pageId":"page-1"}',
				input: { pageId: "page-1" },
				state: "input-complete",
			},
			{
				type: "tool-call",
				id: "call-3",
				name: "search_workspace",
				arguments: '{"query":"Treebeard"}',
				input: { query: "Treebeard" },
				state: "complete",
				output: {
					ok: true,
					hits: [{ pageTitle: "A" }, { pageTitle: "B" }],
				},
			},
			{
				type: "tool-call",
				id: "call-4",
				name: "read_page",
				arguments: '{"pageId":"missing"}',
				input: { pageId: "missing" },
				state: "error",
				output: { ok: false, error: 'No page with id "missing"' },
			},
			{
				type: "thinking",
				content: "Looking at every page before answering.",
			},
			{ type: "text", content: "Treebeard appears on the board." },
		];

		chatState.messages = [
			{
				id: "assistant-1",
				role: "assistant",
				parts,
			} as unknown as UIMessage,
		];

		const { container } = renderPanel();
		expect(container.textContent).toContain("Treebeard appears on the board.");
		expect(container.textContent).not.toContain('Searching for "Treebeard"');
		expect(container.textContent).not.toContain(
			"Looking at every page before answering.",
		);
		expect(container.querySelectorAll("details").length).toBe(0);

		const toggle = Array.from(container.querySelectorAll("button")).find(
			(button) => button.hasAttribute("aria-expanded"),
		) as HTMLElement;
		expect(toggle).toBeTruthy();
		expect(toggle.textContent).toContain("Working…");
		expect(toggle.getAttribute("aria-expanded")).toBe("false");

		fireEvent.click(toggle);
		expect(toggle.getAttribute("aria-expanded")).toBe("true");
		expect(container.textContent).toContain('Searching for "Treebeard"');
		expect(container.textContent).toContain("Starting…");
		expect(container.textContent).toContain("Read page");
		expect(container.textContent).toContain("Running…");
		expect(container.textContent).toContain("2 hits");
		expect(container.textContent).toContain('No page with id "missing"');
		expect(container.textContent).toContain(
			"Looking at every page before answering.",
		);
		expect(container.textContent).not.toContain('"hits"');

		fireEvent.click(toggle);
		expect(container.textContent).not.toContain('Searching for "Treebeard"');
	});

	it("names the finished activity instead of claiming it is still thinking", () => {
		chatState.messages = [
			{
				id: "assistant-done",
				role: "assistant",
				parts: [
					{
						type: "tool-call",
						id: "call-done",
						name: "list_pages",
						arguments: "{}",
						input: {},
						state: "complete",
						output: { ok: true, pages: [{}, {}, {}] },
					},
					{ type: "thinking", content: "Picked the three pages." },
					{ type: "text", content: "You have three pages." },
				],
			} as unknown as UIMessage,
		];

		const { container } = renderPanel();
		const toggle = Array.from(container.querySelectorAll("button")).find(
			(button) => button.hasAttribute("aria-expanded"),
		) as HTMLElement;
		expect(toggle).toBeTruthy();
		expect(toggle.textContent).toContain("Listed pages · reasoning");
		expect(toggle.textContent).not.toContain("Thinking");
	});

	it("opens the activity list and offers approval when a tool needs approval", () => {
		chatState.messages = [
			{
				id: "assistant-approval",
				role: "assistant",
				parts: [
					{
						type: "tool-call",
						id: "call-approval",
						name: "delete_page",
						arguments: '{"pageId":"page-1"}',
						input: { pageId: "page-1" },
						state: "approval-requested",
						approval: { id: "approval-1", needsApproval: true },
					},
				],
			} as unknown as UIMessage,
		];

		const { container } = renderPanel();
		expect(container.textContent).toContain("Needs approval");
		expect(container.textContent).toContain("Waiting for approval");

		const approve = Array.from(container.querySelectorAll("wa-button")).find(
			(button) => button.textContent?.trim() === "Approve",
		) as HTMLElement;
		const reject = Array.from(container.querySelectorAll("wa-button")).find(
			(button) => button.textContent?.trim() === "Reject",
		) as HTMLElement;
		expect(approve).toBeTruthy();
		expect(reject).toBeTruthy();

		fireEvent.click(approve);
		expect(chatState.addToolApprovalResponse).toHaveBeenCalledWith({
			id: "approval-1",
			approved: true,
		});
		fireEvent.click(reject);
		expect(chatState.addToolApprovalResponse).toHaveBeenCalledWith({
			id: "approval-1",
			approved: false,
		});
	});
});
