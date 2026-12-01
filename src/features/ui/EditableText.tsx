import type WaInput from "@awesome.me/webawesome/dist/components/input/input.js";
import { createEffect, createSignal, onCleanup, onMount, Show } from "solid-js";
import { cn } from "#/utils/misc";
import { inlineInputStyle } from "./editableText.css";

interface EditableTextProps {
	value: string;
	onChange: (value: string) => void;
	onConfirm?: () => void;
	onCancel?: () => void;
	placeholder?: string;
	ariaLabel?: string;
	class?: string;
	isolateEvents?: boolean;
	autoFocus?: boolean;
	endIcon?: string;
}

export function EditableText(props: EditableTextProps) {
	let inputRef!: HTMLElement;
	let isCanceling = false;
	let isFocused = false;

	const [value, setValue] = createSignal(props.value);

	createEffect(() => {
		const next = props.value;
		if (isFocused) return;
		setValue(next);
	});

	const handleEvent = (e: Event) => {
		if (props.isolateEvents) {
			e.stopPropagation();
		}
	};

	onMount(() => {
		if (!inputRef) return;

		const eventsToIsolate = ["click", "dblclick", "pointerdown", "mousedown"];

		if (props.isolateEvents) {
			eventsToIsolate.forEach((evt) => {
				inputRef?.addEventListener(evt, handleEvent);
			});
		}

		const handleKeyDown = (e: KeyboardEvent) => {
			if (props.isolateEvents) e.stopPropagation();

			if (e.key === "Enter") {
				e.preventDefault();
				inputRef?.blur();
			} else if (e.key === "Escape") {
				e.preventDefault();

				isCanceling = true;
				props.onCancel?.();
				inputRef?.blur();
			}
		};

		const handleBlur = (e: FocusEvent) => {
			if (props.isolateEvents) e.stopPropagation();

			if (isCanceling) {
				isCanceling = false;
				return;
			}

			props.onConfirm?.();
		};

		inputRef?.addEventListener("keydown", handleKeyDown as EventListener);
		inputRef?.addEventListener("blur", handleBlur as EventListener);

		onCleanup(() => {
			if (props.isolateEvents) {
				eventsToIsolate.forEach((evt) => {
					inputRef?.removeEventListener(evt, handleEvent);
				});
			}

			inputRef?.removeEventListener("keydown", handleKeyDown as EventListener);
			inputRef?.removeEventListener("blur", handleBlur as EventListener);
		});

		if (props.autoFocus) {
			inputRef.setAttribute("autofocus", "");
			queueMicrotask(() => {
				inputRef?.focus();
			});
		}
	});

	return (
		<wa-input
			ref={(el) => {
				inputRef = el;
			}}
			class={cn(inlineInputStyle, props.class)}
			type="text"
			value={value()}
			placeholder={props.placeholder ?? "Untitled"}
			aria-label={props.ariaLabel ?? "Editable text"}
			onInput={(e) => {
				const target = e.currentTarget as WaInput;
				if (!target) return;

				props.onChange(String(target.value));
			}}
			onFocus={(e) => {
				isFocused = true;
				const label = (e.currentTarget as WaInput).closest(".st-header-label");
				label?.setAttribute("draggable", "false");
			}}
			onBlur={(e) => {
				isFocused = false;
				const label = (e.currentTarget as WaInput).closest(".st-header-label");
				label?.setAttribute("draggable", "true");
			}}
		>
			<Show when={props.endIcon}>
				<wa-icon name={props.endIcon} slot="end"></wa-icon>
			</Show>
		</wa-input>
	);
}

export default EditableText;
