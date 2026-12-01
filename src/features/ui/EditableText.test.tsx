import { fireEvent, render } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { describe, expect, it, vi } from "vitest";
import EditableText from "./EditableText";

vi.mock("./editableText.css", () => ({ inlineInputStyle: "editable-text" }));

type InputElement = HTMLElement & { value: string };

const setup = () => {
	const [value, setValue] = createSignal("Original");
	const onConfirm = vi.fn();
	const { container } = render(() => (
		<EditableText
			value={value()}
			onChange={() => {}}
			onConfirm={onConfirm}
			ariaLabel="Page title"
		/>
	));
	const input = container.querySelector("wa-input") as InputElement;
	return { input, onConfirm, setValue };
};

describe("EditableText", () => {
	it("keeps the draft when the bound value changes while focused", () => {
		const { input, setValue } = setup();

		expect(input.value).toBe("Original");

		fireEvent.focus(input);
		setValue("Changed by a teammate");

		expect(input.value).toBe("Original");
	});

	it("follows the bound value when the field is not focused", () => {
		const { input, setValue } = setup();

		fireEvent.focus(input);
		setValue("Changed by a teammate");
		fireEvent.blur(input);

		setValue("Changed again");

		expect(input.value).toBe("Changed again");
	});

	it("confirms on blur", () => {
		const { input, onConfirm } = setup();

		fireEvent.focus(input);
		fireEvent.blur(input);

		expect(onConfirm).toHaveBeenCalledTimes(1);
	});
});
