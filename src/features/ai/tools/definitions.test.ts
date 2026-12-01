import { describe, expect, it } from "vitest";
import {
	addTableRowTool,
	assignCardTool,
	clearTableRowsTool,
	createCardTool,
	createPageTool,
	deleteCardTool,
	deleteKanbanColumnTool,
	deletePageTool,
	deleteTableColumnTool,
	deleteTableRowsTool,
	moveCardTool,
	movePageTool,
	moveTableColumnTool,
	navigateToPageTool,
	openCardTool,
	readPageTool,
	renamePageTool,
	renameTableColumnTool,
	searchWorkspaceTool,
	setCardTagsTool,
	updatePageTool,
	updateTableRowTool,
	workspaceToolDefinitions,
} from "./definitions";

describe("workspace tool definitions", () => {
	it("exposes every documented tool", () => {
		expect(workspaceToolDefinitions.map((tool) => tool.name).sort()).toEqual([
			"add_table_column",
			"add_table_row",
			"assign_card",
			"clear_table_rows",
			"create_card",
			"create_kanban_column",
			"create_page",
			"delete_card",
			"delete_kanban_column",
			"delete_page",
			"delete_table_column",
			"delete_table_rows",
			"list_pages",
			"move_card",
			"move_kanban_column",
			"move_page",
			"move_table_column",
			"navigate_to_page",
			"open_card",
			"read_board",
			"read_page",
			"read_table",
			"rename_page",
			"rename_table_column",
			"search_workspace",
			"set_card_tags",
			"update_card",
			"update_kanban_column",
			"update_page",
			"update_table_row",
		]);
	});

	it("requires a page id for page reads", () => {
		expect(readPageTool.inputSchema.safeParse({}).success).toBe(false);
		expect(readPageTool.inputSchema.parse({ pageId: "page-1" })).toEqual({
			pageId: "page-1",
		});
	});

	it("marks destructive tools for approval", () => {
		expect(deletePageTool.needsApproval).toBe(true);
		expect(renamePageTool.needsApproval).toBe(true);
		expect(updatePageTool.needsApproval).toBe(true);
		expect(deleteCardTool.needsApproval).toBe(true);
		expect(deleteKanbanColumnTool.needsApproval).toBe(true);
		expect(deleteTableRowsTool.needsApproval).toBe(true);
		expect(deleteTableColumnTool.needsApproval).toBe(true);
		expect(clearTableRowsTool.needsApproval).toBe(true);
	});

	it("keeps additive tools free of approval", () => {
		expect(createCardTool.needsApproval).toBeUndefined();
		expect(createPageTool.needsApproval).toBeUndefined();
	});

	it("requires approval before replacing a card's tags", () => {
		expect(setCardTagsTool.needsApproval).toBe(true);
	});

	it("applies defaults for optional fields", () => {
		expect(
			searchWorkspaceTool.inputSchema.parse({ query: "treebeard" }),
		).toEqual({
			query: "treebeard",
		});
		expect(addTableRowTool.inputSchema.parse({ pageId: "page-1" })).toEqual({
			pageId: "page-1",
			values: {},
		});
		expect(createPageTool.inputSchema.parse({ title: "New page" })).toEqual({
			title: "New page",
			kind: "markdown",
		});
	});

	it("rejects incomplete writes", () => {
		expect(
			moveCardTool.inputSchema.safeParse({ pageId: "page-1" }).success,
		).toBe(false);
		expect(
			moveCardTool.inputSchema.safeParse({
				pageId: "page-1",
				cardId: "card-1",
				column: "Done",
			}).success,
		).toBe(true);
	});

	it("requires values when updating a table row", () => {
		expect(
			updateTableRowTool.inputSchema.safeParse({
				pageId: "page-1",
				rowId: "row_1",
				values: {},
			}).success,
		).toBe(false);
		expect(
			updateTableRowTool.inputSchema.parse({
				pageId: "page-1",
				rowId: "row_1",
				values: { Name: "Whiskers" },
			}),
		).toEqual({
			pageId: "page-1",
			rowId: "row_1",
			values: { Name: "Whiskers" },
		});
	});

	it("accepts page content and row data when creating a page", () => {
		expect(
			createPageTool.inputSchema.parse({
				title: "Cats",
				kind: "table",
				columns: ["Name", "Breed"],
				rows: [["Whiskers", "Siamese"]],
			}),
		).toEqual({
			title: "Cats",
			kind: "table",
			columns: ["Name", "Breed"],
			rows: [["Whiskers", "Siamese"]],
		});
	});

	it("requires a target position when moving a page", () => {
		expect(
			movePageTool.inputSchema.safeParse({ pageId: "page-1" }).success,
		).toBe(false);
		expect(
			movePageTool.inputSchema.parse({ pageId: "page-1", position: 0 }),
		).toEqual({ pageId: "page-1", position: 0 });
	});

	it("accepts tags and assignees by name", () => {
		expect(
			setCardTagsTool.inputSchema.parse({
				pageId: "page-1",
				cardId: "card-1",
				tags: ["bug", "urgent"],
			}),
		).toEqual({
			pageId: "page-1",
			cardId: "card-1",
			tags: ["bug", "urgent"],
		});
		expect(
			assignCardTool.inputSchema.parse({
				pageId: "page-1",
				cardId: "card-1",
				assignees: ["Ada Lovelace"],
			}),
		).toEqual({
			pageId: "page-1",
			cardId: "card-1",
			assignees: ["Ada Lovelace"],
		});
	});

	it("accepts navigation targets", () => {
		expect(navigateToPageTool.inputSchema.parse({ pageId: "page-1" })).toEqual({
			pageId: "page-1",
		});
		expect(
			openCardTool.inputSchema.safeParse({ pageId: "page-1" }).success,
		).toBe(false);
		expect(
			openCardTool.inputSchema.parse({ pageId: "page-1", cardId: "card-1" }),
		).toEqual({ pageId: "page-1", cardId: "card-1" });
	});

	it("accepts the new reorder and rename tools", () => {
		expect(
			moveTableColumnTool.inputSchema.parse({
				pageId: "page-1",
				column: "Name",
				position: 1,
			}),
		).toEqual({ pageId: "page-1", column: "Name", position: 1 });
		expect(
			renameTableColumnTool.inputSchema.parse({
				pageId: "page-1",
				column: "col_name",
				newLabel: "Cat name",
			}),
		).toEqual({
			pageId: "page-1",
			column: "col_name",
			newLabel: "Cat name",
		});
	});
});
