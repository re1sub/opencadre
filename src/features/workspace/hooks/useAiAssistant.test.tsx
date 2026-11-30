import { render } from "@solidjs/testing-library";
import { beforeEach, describe, expect, it, vi } from "vitest";

const STORAGE_KEY = "opencadre:ai-assistant-open";

type AiAssistantApi = ReturnType<
	typeof import("./useAiAssistant").useAiAssistant
>;

const loadAssistant = async () => {
	vi.resetModules();
	const { useAiAssistant } = await import("./useAiAssistant");
	let api: AiAssistantApi | undefined;

	const Probe = () => {
		api = useAiAssistant();
		return null;
	};

	render(() => <Probe />);
	return api as AiAssistantApi;
};

beforeEach(() => {
	localStorage.clear();
});

describe("useAiAssistant", () => {
	it("does not inherit the persisted docked state in drawer mode", async () => {
		localStorage.setItem(STORAGE_KEY, "true");
		const assistant = await loadAssistant();

		expect(assistant.isOpen(false)).toBe(true);
		expect(assistant.isOpen(true)).toBe(false);

		assistant.toggle(true);

		expect(assistant.isOpen(true)).toBe(true);
		expect(localStorage.getItem(STORAGE_KEY)).toBe("true");
	});

	it("does not arm the drawer when opened while docked", async () => {
		const assistant = await loadAssistant();

		assistant.setOpen(false, true);

		expect(assistant.isOpen(false)).toBe(true);
		expect(assistant.isOpen(true)).toBe(false);
	});

	it("resets drawer state without changing the docked preference", async () => {
		const assistant = await loadAssistant();

		assistant.setOpen(true, true);
		expect(assistant.isOpen(true)).toBe(true);

		assistant.resetDrawerOpen();

		expect(assistant.isOpen(true)).toBe(false);
		expect(assistant.isOpen(false)).toBe(true);
	});

	it("clears a manually opened drawer when closed while docked", async () => {
		const assistant = await loadAssistant();

		assistant.setOpen(true, true);
		assistant.setOpen(false, false);

		expect(assistant.isOpen(true)).toBe(false);
		expect(assistant.isOpen(false)).toBe(false);
		expect(localStorage.getItem(STORAGE_KEY)).toBe("false");
	});
});
