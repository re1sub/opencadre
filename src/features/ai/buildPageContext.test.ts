import { describe, expect, it } from "vitest";
import { buildPageContextPrompt } from "./buildPageContext";
import { MAX_PAGE_CONTEXT_CHARS } from "./constants";

describe("buildPageContextPrompt", () => {
	it("returns the request unchanged when no context is available", () => {
		expect(buildPageContextPrompt("what's this page about", undefined)).toBe(
			"what's this page about",
		);
	});

	it("includes the page title, selection, and bounded content", () => {
		const result = buildPageContextPrompt("summarize", {
			title: "Sprint notes",
			selection: "ship on Friday",
			content: "a".repeat(MAX_PAGE_CONTEXT_CHARS + 50),
		});

		expect(result).toContain("Current page: Sprint notes");
		expect(result).toContain("Selected text:\nship on Friday");
		expect(result).toContain("[... truncated ...]");
		expect(result).toContain("User request:\nsummarize");
		expect(result.length).toBeLessThan(MAX_PAGE_CONTEXT_CHARS * 2 + 200);
	});
});
