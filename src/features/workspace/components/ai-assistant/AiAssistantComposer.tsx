import { Show } from "solid-js";
import { useAiSettings } from "#/features/ai/hooks/useAiSettings";
import {
	composerBox,
	composerFooter,
	composerInput,
	composerTextarea,
	disclaimer,
	sendButton,
	sendingText,
} from "../aiAssistantPanel.css";

interface AiAssistantComposerProps {
	prompt: string;
	onPromptChange: (value: string) => void;
	onSend: () => void;
	isLoading: boolean;
}

const AiAssistantComposer = (props: AiAssistantComposerProps) => {
	const { includeContext } = useAiSettings();
	return (
		<div slot="footer" class={composerFooter}>
			<div class={composerBox}>
				<div class={composerInput}>
					<wa-textarea
						autofocus
						class={composerTextarea}
						value={props.prompt}
						placeholder="Ask AI about this workspace..."
						rows={3}
						resize="none"
						onInput={(e) =>
							props.onPromptChange(
								(e.currentTarget as HTMLElement & { value: string }).value,
							)
						}
						onKeyDown={(e) => {
							if (
								e.key === "Enter" &&
								(!e.shiftKey || e.metaKey || e.ctrlKey)
							) {
								e.preventDefault();
								props.onSend();
							}
						}}
					></wa-textarea>
					<Show
						when={props.isLoading}
						fallback={
							<wa-button
								type="button"
								variant="neutral"
								appearance="plain"
								aria-label="Send prompt"
								size="s"
								disabled={!props.prompt.trim()}
								onClick={props.onSend}
								class={sendButton}
							>
								<wa-icon name="send-horizontal" label="Send"></wa-icon>
							</wa-button>
						}
					>
						<span class={sendingText}>Sending...</span>
					</Show>
				</div>
			</div>
			<p class={disclaimer}>
				AI can make mistakes. Verify important information.
				<br />
				<Show when={!includeContext()}>
					<p class={disclaimer} style="color: var(--wa-color-brand)">
						Workspace context is currently disabled. <br />
						To include it, go to Settings &gt; AI.
					</p>
				</Show>
			</p>
		</div>
	);
};

export default AiAssistantComposer;
