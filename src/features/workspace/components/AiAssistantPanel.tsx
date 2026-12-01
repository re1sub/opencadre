import type { UIMessage } from "@tanstack/ai-solid";
import { createEffect, createSignal, Show, untrack } from "solid-js";
import { Portal } from "solid-js/web";
import {
	createWorkspaceTools,
	type WorkspaceToolsContext,
} from "#/features/ai/tools/createWorkspaceTools";
import type { AiWorkspaceContext } from "#/types/ai";
import { useAiAssistant } from "../hooks/useAiAssistant";
import { useAiSidebarResize } from "../hooks/useAiSidebarResize";
import AiAssistantChat, {
	type AiChatController,
} from "./ai-assistant/AiAssistantChat";
import AiAssistantHeader from "./ai-assistant/AiAssistantHeader";
import {
	aiDrawer,
	aiSidebarResizer,
	panel,
	panelClosed,
} from "./aiAssistantPanel.css";

interface AiAssistantPanelProps {
	useDrawer?: () => boolean;
	context?: () => AiWorkspaceContext | undefined;
	toolContext?: () => WorkspaceToolsContext;
	maximized?: () => boolean;
	onMaximizedChange?: (value: boolean) => void;
}

const AiAssistantPanel = (props: AiAssistantPanelProps) => {
	const { isOpen, close } = useAiAssistant();
	const { width, minWidth, maxWidth, onResizePointerDown, onResizeKeyDown } =
		useAiSidebarResize();
	const drawer = () => props.useDrawer?.() ?? false;
	const isPanelOpen = () => isOpen(drawer());

	const [localMaximized, setLocalMaximized] = createSignal(false);
	const isMaximized = () => props.maximized?.() ?? localMaximized();
	const setIsMaximized: (value: boolean) => void = (value) => {
		if (props.onMaximizedChange) {
			props.onMaximizedChange(value);
			return;
		}
		setLocalMaximized(value);
	};

	const [includeContext, setIncludeContext] = createSignal(false);
	const [initialMessages, setInitialMessages] = createSignal<UIMessage[]>([]);
	const [controller, setController] = createSignal<AiChatController | null>(
		null,
	);

	const tools = props.toolContext
		? createWorkspaceTools(props.toolContext())
		: undefined;
	// TanStack captures `tools` when the chat client is constructed, so the
	// session is recreated when the consent checkbox changes. The transcript is
	// carried across through the message snapshot below.
	const chatSessionKey = () => (includeContext() ? "tools" : "plain");

	const conversation = () => (
		<Show when={chatSessionKey()} keyed>
			{(key) => (
				<AiAssistantChat
					tools={key === "tools" ? tools : undefined}
					context={props.context}
					includeContext={key === "tools"}
					onIncludeContextChange={setIncludeContext}
					isOpen={isPanelOpen()}
					initialMessages={untrack(initialMessages)}
					onMessagesChange={setInitialMessages}
					onController={setController}
				/>
			)}
		</Show>
	);

	createEffect(() => {
		drawer();
		if (!isPanelOpen()) {
			setIncludeContext(false);
		}
	});

	const handleNewChat = () => {
		controller()?.newChat();
	};

	return (
		<Show
			when={drawer()}
			fallback={
				<aside
					id="ai-assistant-panel"
					slot="aside"
					class={`${panel} ${isPanelOpen() ? "" : panelClosed}`}
					aria-label="AI Assistant (beta)"
					inert={!isPanelOpen()}
				>
					<Show when={!isMaximized()}>
						<hr
							class={aiSidebarResizer}
							aria-label="Resize"
							aria-controls="ai-assistant-panel"
							aria-orientation="vertical"
							aria-valuemin={minWidth}
							aria-valuemax={maxWidth()}
							aria-valuenow={width()}
							tabIndex={isPanelOpen() ? 0 : -1}
							onPointerDown={onResizePointerDown}
							onKeyDown={onResizeKeyDown}
						/>
					</Show>
					<AiAssistantHeader
						isMaximized={isMaximized}
						onNewChat={handleNewChat}
						onRecentChats={() => console.log("TODO: store chats history in DB")}
						onToggleMaximize={() => setIsMaximized(!isMaximized())}
						onClose={() => close(drawer())}
					/>

					{conversation()}
				</aside>
			}
		>
			<Portal>
				<wa-drawer
					id="ai-assistant-panel"
					label="AI Assistant (beta)"
					placement="end"
					open={isPanelOpen()}
					light-dismiss
					without-header
					class={aiDrawer}
					on:wa-after-hide={() => close(drawer())}
					style={{ "--size": isMaximized() ? "100vw" : "" }}
				>
					<AiAssistantHeader
						isMaximized={isMaximized}
						onNewChat={handleNewChat}
						onRecentChats={() => console.log("TODO: store chats history in DB")}
						onToggleMaximize={() => setIsMaximized(!isMaximized())}
						onClose={() => close(drawer())}
					/>
					{conversation()}
				</wa-drawer>
			</Portal>
		</Show>
	);
};

export default AiAssistantPanel;
