import type { AnyClientTool } from "@tanstack/ai/client";
import { createRoot } from "solid-js";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AiPageContext, AiWorkspaceContext } from "#/types/ai";
import { useAiChat } from "./useAiChat";

const chatState = vi.hoisted(() => ({
	sendMessage: vi.fn(
		async (
			_text: string,
			_options?: { body?: Record<string, string> },
		): Promise<undefined> => undefined,
	),
	addToolResult: vi.fn(async () => undefined),
	cancelInterrupts: vi.fn(),
	isLoading: false,
	messages: [] as unknown[],
	pendingInterrupts: [] as unknown[],
	useChatOptions: undefined as
		| {
				onChunk?: () => void;
				onFinish?: (message: unknown) => Promise<void>;
				tools?: unknown;
		  }
		| undefined,
}));

vi.mock("@tanstack/ai-solid", () => ({
	fetchServerSentEvents: vi.fn(() => ({})),
	useChat: vi.fn((options?: { tools?: unknown; onChunk?: () => void }) => {
		chatState.useChatOptions = options;
		return {
			addToolResult: chatState.addToolResult,
			cancelInterrupts: chatState.cancelInterrupts,
			clear: vi.fn(),
			error: () => undefined,
			isLoading: () => chatState.isLoading,
			messages: () => chatState.messages,
			pendingInterrupts: () => chatState.pendingInterrupts,
			resuming: () => false,
			sendMessage: chatState.sendMessage,
			setMessages: vi.fn(),
			stop: vi.fn(),
		};
	}),
}));

vi.mock("#/utils/supabase", () => ({
	supabase: {
		auth: {
			getSession: vi.fn(async () => ({
				data: { session: { access_token: "token" } },
			})),
			getUser: vi.fn(async () => ({ data: { user: null } })),
		},
		from: vi.fn(() => ({
			insert: vi.fn(async () => ({ error: null })),
		})),
	},
}));

const workspaceContext: AiWorkspaceContext = {
	kind: "workspace",
	workspaceName: "Test workspace",
	pages: [
		{
			id: "page-1",
			title: "Current page",
			kind: "markdown",
			content: "A private page body",
			current: true,
		},
	],
};

const pageContext: AiPageContext = {
	title: "Sprint notes",
	content: "A private page body",
};

const setup = (
	context?: () => AiWorkspaceContext | AiPageContext | undefined,
) => {
	let chat!: ReturnType<typeof useAiChat>;
	createRoot(() => {
		chat = useAiChat(context ? { context } : {});
	});
	return chat;
};

const setupWithTools = (
	tools: NonNullable<Parameters<typeof useAiChat>[0]>["tools"],
) => {
	createRoot(() => {
		useAiChat({ tools });
	});
};

const lastCall = () => chatState.sendMessage.mock.calls[0];

const wait = (ms: number) =>
	new Promise<void>((resolve) => setTimeout(resolve, ms));

beforeEach(() => {
	chatState.sendMessage.mockClear();
	chatState.addToolResult.mockClear();
	chatState.cancelInterrupts.mockClear();
	chatState.isLoading = false;
	chatState.messages = [];
	chatState.pendingInterrupts = [];
	chatState.useChatOptions = undefined;
});

describe("useAiChat", () => {
	it("sends the clean request with workspace context in the request body", async () => {
		const chat = setup(() => workspaceContext);

		await chat.send("What's the current page talking about?");

		expect(chatState.sendMessage).toHaveBeenCalledTimes(1);
		const [text, options] = lastCall();
		expect(text).toBe("What's the current page talking about?");
		const contextPrompt = options?.body?.aiContextPrompt ?? "";
		expect(contextPrompt).toContain("<workspace_context>");
		expect(contextPrompt).toContain("Workspace: Test workspace");
		expect(contextPrompt).not.toContain("User request:");
	});

	it("sends page context in the request body", async () => {
		const chat = setup(() => pageContext);

		await chat.send("summarize");

		const [text, options] = lastCall();
		expect(text).toBe("summarize");
		const contextPrompt = options?.body?.aiContextPrompt ?? "";
		expect(contextPrompt).toContain(
			"The following page context was supplied by the user",
		);
		expect(contextPrompt).not.toContain("User request:");
	});

	it("sends a plain message when context is not supplied", async () => {
		const chat = setup();

		await chat.send("hello");

		expect(chatState.sendMessage).toHaveBeenCalledWith("hello");
	});

	it("passes workspace tools to useChat", () => {
		const tools = [
			{ name: "list_pages", description: "List pages" },
		] as unknown as AnyClientTool[];

		setupWithTools(() => tools);

		expect(chatState.useChatOptions?.tools).toEqual(tools);
	});

	it("does not register tools when none are supplied", () => {
		setup(() => workspaceContext);

		expect(chatState.useChatOptions?.tools).toBeUndefined();
	});

	it("re-reads the transcript on every stream chunk", () => {
		const messages = [
			{
				id: "assistant-1",
				role: "assistant" as const,
				parts: [{ type: "text" as const, content: "Working" }],
			},
		];
		chatState.messages = messages;

		let chat!: ReturnType<typeof useAiChat>;
		createRoot(() => {
			chat = useAiChat({});
		});

		const before = chat.messages();
		expect(before).toHaveLength(1);

		// The client mutates the transcript in place without replacing the array,
		// so no signal fires on its own.
		messages[0].parts[0].content = "Finished the tool call";
		chatState.useChatOptions?.onChunk?.();

		const after = chat.messages();
		expect(after).not.toBe(before);
		expect(after[0].parts[0]).toEqual({
			type: "text",
			content: "Finished the tool call",
		});
	});

	describe("stuck run recovery", () => {
		const finishedToolMessage = (parts: Record<string, unknown>[]) => ({
			id: "assistant-1",
			role: "assistant",
			parts,
		});

		it("reports a finished tool and cancels an interrupt batch that never submitted", async () => {
			chatState.messages = [
				finishedToolMessage([
					{
						type: "tool-call",
						id: "call-1",
						name: "create_card",
						state: "complete",
						output: { ok: true },
					},
				]),
			];
			chatState.pendingInterrupts = [{ id: "interrupt-1" }];

			setup(() => workspaceContext);
			await wait(150);

			expect(chatState.addToolResult).toHaveBeenCalledWith(
				expect.objectContaining({
					toolCallId: "call-1",
					tool: "create_card",
					state: "output-available",
				}),
			);
			expect(chatState.cancelInterrupts).toHaveBeenCalledTimes(1);
		});

		it("leaves a batch alone while a tool waits for approval", async () => {
			chatState.messages = [
				finishedToolMessage([
					{
						type: "tool-call",
						id: "call-1",
						name: "delete_page",
						state: "approval-requested",
					},
				]),
			];
			chatState.pendingInterrupts = [{ id: "interrupt-1" }];

			setup(() => workspaceContext);
			await wait(150);

			expect(chatState.cancelInterrupts).not.toHaveBeenCalled();
		});

		it("does nothing while the run is still streaming", async () => {
			chatState.isLoading = true;
			chatState.messages = [
				finishedToolMessage([
					{
						type: "tool-call",
						id: "call-1",
						name: "create_card",
						state: "complete",
					},
				]),
			];
			chatState.pendingInterrupts = [{ id: "interrupt-1" }];

			setup(() => workspaceContext);
			await wait(150);

			expect(chatState.cancelInterrupts).not.toHaveBeenCalled();
		});
	});
});
