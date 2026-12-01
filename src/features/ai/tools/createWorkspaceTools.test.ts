import { describe, expect, it, vi } from "vitest";

vi.mock("#/utils/supabase", () => ({ supabase: {} }));

vi.mock("./kanbanData", () => ({
	loadBoardColumns: vi.fn(async () => [
		{
			id: "col-1",
			title: "To Do",
			color: "",
			cards: [
				{ id: "card-1", title: "test", description: "", tagIds: ["tag-1"] },
			],
		},
	]),
}));

import type { Tag } from "#/features/tags/types";
import type { Page } from "#/features/workspace/types";
import { createWorkspaceTools } from "./createWorkspaceTools";

const tags: Tag[] = [
	{
		id: "tag-1",
		name: "Design",
		color: "",
		createdAt: "2026-01-01T00:00:00.000Z",
	},
];

const page = (id: string, title: string): Page => ({
	id,
	workspaceId: "ws",
	title,
	kind: "markdown",
	content: "",
	createdAt: "2026-01-01T00:00:00.000Z",
	updatedAt: "2026-01-01T00:00:00.000Z",
	ownerId: null,
});

const setup = (initialPages: Page[]) => {
	let pages = [...initialPages];

	const openPage = vi.fn();

	const reorderPage = vi.fn(async (pageId: string, position: number) => {
		const index = pages.findIndex((entry) => entry.id === pageId);
		if (index === -1) return;
		const [moved] = pages.splice(index, 1);
		pages.splice(position, 0, moved);
	});

	const addPage = vi.fn(
		async (_kind: string, title: string, content?: string) => {
			const created = { ...page("new-page", title), content: content ?? "" };
			pages = [...pages, created];
			return created;
		},
	);

	const tools = createWorkspaceTools({
		workspaceId: () => "ws",
		pages: () => pages,
		activePageId: () => null,
		vault: {} as never,
		tags: () => tags,
		members: () => [],
		addPage: async (kind, title, content) =>
			(await addPage(kind, title, content)) as Page,
		reorderPage,
		openPage,
		renamePage: async () => {},
		deletePage: async () => {},
	});

	const execute = (name: string, input: unknown) => {
		const tool = tools.find((entry) => entry.name === name) as unknown as {
			execute: (input: unknown) => Promise<unknown>;
		};
		return tool.execute(input);
	};

	return { execute, reorderPage, addPage, openPage, pages: () => pages };
};

describe("workspace tool handlers", () => {
	it("lists pages in sidebar order with their positions", async () => {
		const { execute } = setup([page("p1", "Cats"), page("p2", "Inventory")]);

		const result = (await execute("list_pages", {})) as {
			pages: Array<{ id: string; position: number }>;
		};

		expect(result.pages.map((entry) => entry.id)).toEqual(["p1", "p2"]);
		expect(result.pages.map((entry) => entry.position)).toEqual([0, 1]);
	});

	it("moves a page to a clamped position and reports the new order", async () => {
		const { execute, reorderPage, pages } = setup([
			page("p1", "Cats"),
			page("p2", "Inventory"),
			page("p3", "Notes"),
		]);

		const result = (await execute("move_page", {
			pageId: "p1",
			position: 9,
		})) as { ok: boolean; message: string };

		expect(result.ok).toBe(true);
		expect(reorderPage).toHaveBeenCalledWith("p1", 2);
		expect(pages().map((entry) => entry.title)).toEqual([
			"Inventory",
			"Notes",
			"Cats",
		]);
		expect(result.message).toContain("1. Inventory");
	});

	it("opens a page by id", async () => {
		const { execute, openPage } = setup([
			page("p1", "Cats"),
			page("p2", "Inventory"),
		]);

		const result = (await execute("navigate_to_page", {
			pageId: "p2",
		})) as { ok: boolean; message: string };

		expect(result.ok).toBe(true);
		expect(openPage).toHaveBeenCalledWith("p2");
		expect(result.message).toContain("Inventory");
	});

	it("opens a board with a card focused", async () => {
		const { execute, openPage } = setup([
			{ ...page("p1", "Cats Tasks"), kind: "kanban" },
		]);

		const result = (await execute("open_card", {
			pageId: "p1",
			cardId: "card-1",
		})) as { ok: boolean; message: string };

		expect(result.ok).toBe(true);
		expect(openPage).toHaveBeenCalledWith("p1", { cardId: "card-1" });
		expect(result.message).toContain("test");
	});

	it("navigates by title using the resolved page id", async () => {
		const { execute, openPage } = setup([
			page("p1", "Cats"),
			page("p2", "Inventory"),
		]);

		const result = (await execute("navigate_to_page", {
			pageId: "Inventory",
		})) as { ok: boolean; message: string };

		expect(result.ok).toBe(true);
		expect(openPage).toHaveBeenCalledWith("p2");
		expect(result.message).toContain("Inventory");
	});

	it("opens a card by page title on the resolved page", async () => {
		const { execute, openPage } = setup([
			{ ...page("p1", "Cats Tasks"), kind: "kanban" },
		]);

		const result = (await execute("open_card", {
			pageId: "Cats Tasks",
			cardId: "card-1",
		})) as { ok: boolean };

		expect(result.ok).toBe(true);
		expect(openPage).toHaveBeenCalledWith("p1", { cardId: "card-1" });
	});

	it("read_board reports the tags already on each card", async () => {
		const { execute } = setup([
			{ ...page("p1", "Cats Tasks"), kind: "kanban" },
		]);

		const result = (await execute("read_board", { pageId: "p1" })) as {
			columns: Array<{ cards: Array<{ id: string; tags: string[] }> }>;
		};

		expect(result.columns[0].cards[0].tags).toEqual(["Design"]);
	});

	it("creates a table page filled with columns and rows in one call", async () => {
		const { execute, addPage } = setup([page("p1", "Cats")]);

		await execute("create_page", {
			title: "Cats",
			kind: "table",
			columns: ["Name", "Breed"],
			rows: [["Whiskers", "Siamese"], ["Mittens"]],
		});

		expect(addPage).toHaveBeenCalledTimes(1);
		const [kind, title, content] = addPage.mock.calls[0];
		expect(kind).toBe("table");
		expect(title).toBe("Cats");

		const table = JSON.parse(content ?? "") as {
			columns: Array<{ accessor: string; label: string }>;
			rows: Array<Record<string, string>>;
		};
		expect(table.columns.map((column) => column.label)).toEqual([
			"Name",
			"Breed",
		]);
		expect(table.rows).toEqual([
			{ id: "row_1", col_1: "Whiskers", col_2: "Siamese" },
			{ id: "row_2", col_1: "Mittens", col_2: "" },
		]);
	});
});
