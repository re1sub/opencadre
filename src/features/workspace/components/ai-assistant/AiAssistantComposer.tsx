import type WaCheckbox from "@awesome.me/webawesome/dist/components/checkbox/checkbox.js";
import { Show } from "solid-js";
import {
	composerBox,
	composerFooter,
	composerInput,
	composerTextarea,
	contextToggle,
	disclaimer,
	sendButton,
	sendingText,
} from "../aiAssistantPanel.css";

interface AiAssistantComposerProps {
	prompt: string;
	onPromptChange: (value: string) => void;
	onSend: () => void;
	isLoading: boolean;
	showContext: boolean;
	includeContext: boolean;
	onIncludeContextChange: (checked: boolean) => void;
}

const AiAssistantComposer = (props: AiAssistantComposerProps) => {
	return (
		<div slot="footer" class={composerFooter}>
			<div class={composerBox}>
				<div class={composerInput}>
					<Show when={props.showContext}>
						<wa-checkbox
							class={contextToggle}
							checked={props.includeContext}
							onChange={(e) =>
								props.onIncludeContextChange(
									(e.currentTarget as WaCheckbox).checked,
								)
							}
							title="Sends decrypted page titles and content from this workspace to the configured AI provider for each request"
						>
							Include workspace context
						</wa-checkbox>
					</Show>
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
			</p>
		</div>
	);
};

export default AiAssistantComposer;
