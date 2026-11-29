import type WaCheckbox from "@awesome.me/webawesome/dist/components/checkbox/checkbox.js";
import { createEffect, createSignal, Show } from "solid-js";
import { useAiChat } from "#/features/ai/hooks/useAiChat";
import MarkdownView from "#/features/markdown/components/MarkdownView";
import type { AiPageContext, EntityContext } from "#/types/ai";
import { featureFlags } from "#/utils/featureFlags";
import { uid } from "#/utils/misc";
import { usePopup } from "#/utils/usePopup";
import { actions, contextToggle, field, panel, result } from "./aiPopup.css";

interface AiPopupProps {
	open: () => boolean;
	anchorRect: () => DOMRect | null;
	onInsert: (text: string) => void;
	onClose: () => void;
	entity?: EntityContext;
	context?: () => AiPageContext | undefined;
}

interface AiPopupElement extends HTMLElement {
	anchor: unknown;
	reposition: () => void;
	active: boolean;
}

const isAiTrigger = (target: HTMLElement | null) =>
	Boolean(target?.closest?.('[id$="-ai"], #ai'));

const AiPopup = (props: AiPopupProps) => {
	const ns = uid();

	const popup = usePopup({ onClose: props.onClose, ignore: isAiTrigger });

	let popupEl!: AiPopupElement;
	let textareaEl!: HTMLTextAreaElement;

	const [prompt, setPrompt] = createSignal("");
	const [includeContext, setIncludeContext] = createSignal(true);
	const { messages, send, isLoading, clear } = useAiChat({
		entity: props.entity,
		context: () => (includeContext() ? props.context?.() : undefined),
	});

	createEffect(() => {
		if (props.open()) {
			setPrompt("");
			clear();
		}
	});

	const assistantText = () => {
		for (let i = messages().length - 1; i >= 0; i--) {
			const message = messages()[i];
			if (message.role !== "assistant") continue;
			const part = message.parts.find((p) => p.type === "text");
			if (part && typeof part.content === "string") return part.content;
		}
		return "";
	};

	let lastAnchorRect: DOMRect | null = null;

	const virtualAnchor = () => {
		const rect = props.anchorRect();
		if (rect) lastAnchorRect = rect;
		return {
			getBoundingClientRect: () => lastAnchorRect ?? new DOMRect(0, 0, 0, 0),
		};
	};

	createEffect(() => {
		const shouldBeOpen = props.open();
		if (shouldBeOpen && !popup.open()) {
			popup.openPopup();
		} else if (!shouldBeOpen && popup.open()) {
			popup.close();
		}
	});

	createEffect(() => {
		const isOpen = props.open();
		const rect = props.anchorRect();

		if (!popupEl || !isOpen || !rect) return;

		queueMicrotask(() => {
			if (!popupEl) return;
			popupEl.anchor = virtualAnchor();
			popupEl.active = true;
			popupEl.reposition();
		});
	});

	const handleSend = () => {
		if (!featureFlags.ai) return;

		const text = prompt().trim();
		if (!text) return;
		void send(text);
	};

	const handleInsertText = () => {
		const text = assistantText();
		if (text) props.onInsert(text);
	};

	return (
		<wa-popup
			ref={(el) => {
				popup.popupRef(el);
				popupEl = el as AiPopupElement;
			}}
			placement="bottom-start"
			distance={6}
			flip
			shift
			auto-size="vertical"
			active={popup.open()}
			on:wa-reposition={() => textareaEl?.focus()}
		>
			<div class={panel}>
				<textarea
					ref={(el) => (textareaEl = el as HTMLTextAreaElement)}
					id={`${ns}-ai-prompt-popup`}
					name={`${ns}-ai-prompt-popup`}
					class={field}
					value={prompt()}
					onInput={(e) => setPrompt(e.currentTarget.value)}
					placeholder="Ask AI to write, summarize, rewrite..."
					onKeyDown={(e) => {
						if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
							e.preventDefault();
							handleSend();
						}
					}}
				></textarea>
				<Show when={props.context}>
					<wa-checkbox
						class={contextToggle}
						checked={includeContext()}
						onChange={(e) =>
							setIncludeContext((e.currentTarget as WaCheckbox).checked)
						}
						title="Sends decrypted page text to the AI provider for this request"
					>
						Use this page
					</wa-checkbox>
				</Show>
				<div class={actions}>
					<Show when={isLoading()}>
						<wa-button
							size="s"
							variant="neutral"
							appearance="outlined"
							disabled
						>
							Sending...
						</wa-button>
					</Show>
					<Show when={!isLoading()}>
						<wa-button
							size="s"
							variant="brand"
							appearance="filled"
							disabled={!prompt().trim()}
							onClick={handleSend}
						>
							<wa-icon slot="start" name="sparkles"></wa-icon>
							Send
						</wa-button>
					</Show>
				</div>
				<Show when={assistantText()}>
					<div class={result}>
						<MarkdownView text={assistantText()} />
					</div>
					<div class={actions}>
						<wa-button
							size="s"
							variant="neutral"
							appearance="filled"
							onClick={handleInsertText}
						>
							Insert text to page
						</wa-button>
					</div>
				</Show>
			</div>
		</wa-popup>
	);
};

export default AiPopup;
