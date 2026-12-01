import { describe, expect, it } from "vitest";
import {
	buildSnippet,
	searchTerms,
	searchWorkspace,
	type WorkspaceSearchDocument,
} from "./searchWorkspace";

const document = (
	overrides: Partial<WorkspaceSearchDocument> = {},
): WorkspaceSearchDocument => ({
	pageId: "page-1",
	pageTitle: "The fellowship",
	pageKind: "kanban",
	source: "card",
	text: "",
	...overrides,
});

describe("searchTerms", () => {
	it("drops short words and dedupes terms", () => {
		expect(searchTerms("Where is Treebeard, treebeard?")).toEqual([
			"where",
			"treebeard",
		]);
	});
});

describe("buildSnippet", () => {
	it("centres the snippet on the first match and marks the cut", () => {
		const text = `${"a ".repeat(200)}Treebeard${" b".repeat(200)}`;
		const snippet = buildSnippet(text, ["treebeard"]);

		expect(snippet).toContain("Treebeard");
		expect(snippet.startsWith("…")).toBe(true);
		expect(snippet.endsWith("…")).toBe(true);
	});
});

describe("searchWorkspace", () => {
	it("finds a term inside a kanban card even when the page title does not match", () => {
		const hits = searchWorkspace(
			[
				document({ text: "Hear the ent moot\nTreebeard walks slowly" }),
				document({
					pageId: "page-2",
					pageTitle: "Groceries",
					pageKind: "markdown",
					source: "text",
					text: "milk and bread",
				}),
			],
			"Treebeard",
		);

		expect(hits).toHaveLength(1);
		expect(hits[0]).toMatchObject({
			pageId: "page-1",
			pageTitle: "The fellowship",
			source: "card",
		});
		expect(hits[0].snippet).toContain("Treebeard");
	});

	it("returns nothing when no term reaches three characters", () => {
		expect(searchWorkspace([document({ text: "Treebeard" })], "is")).toEqual(
			[],
		);
	});

	it("respects the page kind filter", () => {
		const hits = searchWorkspace(
			[
				document({ source: "card", text: "Treebeard" }),
				document({
					pageId: "page-2",
					pageKind: "markdown",
					source: "text",
					text: "Treebeard in prose",
				}),
			],
			"Treebeard",
			{ pageKind: "markdown" },
		);

		expect(hits).toHaveLength(1);
		expect(hits[0].pageId).toBe("page-2");
	});

	it("caps the number of hits", () => {
		const documents = Array.from({ length: 30 }, (_, index) =>
			document({
				pageId: `page-${index}`,
				pageTitle: `Page ${index}`,
				text: "Treebeard",
			}),
		);

		expect(searchWorkspace(documents, "Treebeard", { limit: 5 })).toHaveLength(
			5,
		);
	});

	it("ranks title matches above body-only matches", () => {
		const hits = searchWorkspace(
			[
				document({
					pageId: "body",
					pageTitle: "Notes",
					source: "text",
					text: "a passing mention of Treebeard",
				}),
				document({
					pageId: "title",
					pageTitle: "Treebeard",
					source: "text",
					text: "the ent",
				}),
			],
			"Treebeard",
		);

		expect(hits[0].pageId).toBe("title");
	});
});
