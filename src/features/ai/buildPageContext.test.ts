import { describe, expect, it } from "vitest";
import { buildPageContextBlock } from "./buildPageContext";
import { MAX_PAGE_CONTEXT_CHARS } from "./constants";

describe("buildPageContextBlock", () => {
	it("returns an empty block when no context is available", () => {
		expect(buildPageContextBlock(undefined)).toBe("");
	});

	it("includes the page title, selection, and bounded content", () => {
		const result = buildPageContextBlock({
			title: "Sprint notes",
			selection: "ship on Friday",
			content: "a".repeat(MAX_PAGE_CONTEXT_CHARS + 50),
		});

		expect(result).toContain("Current page: Sprint notes");
		expect(result).toContain("Selected text:\nship on Friday");
		expect(result).toContain("[... truncated ...]");
		expect(result).not.toContain("User request:");
		expect(result.length).toBeLessThan(MAX_PAGE_CONTEXT_CHARS * 2 + 200);
	});
});
