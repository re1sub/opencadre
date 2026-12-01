import { toolDefinition } from "@tanstack/ai/client";
import { z } from "zod";

const pageIdSchema = z
	.string()
	.min(1)
	.describe("Id of a workspace page, as returned by list_pages.");

const pageKindSchema = z.enum(["markdown", "kanban", "table"]);

export const listPagesTool = toolDefinition({
	name: "list_pages",
	description:
		"List every page in the current workspace with its id, title, kind and last update time. Use it before answering questions about what the workspace contains.",
	inputSchema: z.object({}),
});

export const readPageTool = toolDefinition({
	name: "read_page",
	description:
		"Read the full decrypted content of one page. Markdown pages return their text, tables return columns and rows, kanban boards return columns with their cards.",
	inputSchema: z.object({ pageId: pageIdSchema }),
});

export const readBoardTool = toolDefinition({
	name: "read_board",
	description:
		"Read a kanban board: columns in order, and every card with its id, title, description and due date.",
	inputSchema: z.object({ pageId: pageIdSchema }),
});

export const readTableTool = toolDefinition({
	name: "read_table",
	description:
		"Read a table page: column labels and every row with its id and cell values.",
	inputSchema: z.object({ pageId: pageIdSchema }),
});

export const searchWorkspaceTool = toolDefinition({
	name: "search_workspace",
	description:
		"Search every page, table cell and kanban card in the workspace for a word or phrase. Use it before saying something is not in the workspace, then read_page for full context.",
	inputSchema: z.object({
		query: z.string().min(1).describe("Word or phrase to look for."),
		pageKind: pageKindSchema
			.optional()
			.describe("Restrict the search to one kind of page."),
	}),
});

export const navigateToPageTool = toolDefinition({
	name: "navigate_to_page",
	description:
		"Open a page in the workspace editor. Boards and tables only accept writes while they are open, so open the page before adding or changing cards, columns, rows or cells.",
	inputSchema: z.object({ pageId: pageIdSchema }),
});

export const openCardTool = toolDefinition({
	name: "open_card",
	description:
		"Open a page in the editor and focus one of its kanban cards in the card dialog. Use read_board or search_workspace to get the page and card ids.",
	inputSchema: z.object({
		pageId: pageIdSchema,
		cardId: z.string().min(1).describe("Id of the card to open."),
	}),
});

export const createPageTool = toolDefinition({
	name: "create_page",
	description:
		"Create a new page in the current workspace and open it. Markdown pages accept initial text; table pages accept initial columns and rows so the table is filled in one step instead of row by row.",
	inputSchema: z.object({
		title: z.string().min(1).describe("Title for the new page."),
		kind: pageKindSchema
			.default("markdown")
			.describe("Page kind: markdown document, kanban board or table."),
		content: z
			.string()
			.optional()
			.describe("Initial Markdown text. Only used for markdown pages."),
		columns: z
			.array(z.string().min(1))
			.optional()
			.describe("Initial header labels. Only used for table pages."),
		rows: z
			.array(z.array(z.string()))
			.optional()
			.describe(
				"Initial table rows. Each row is a list of cell values matching the columns array. Only used for table pages.",
			),
	}),
});

export const movePageTool = toolDefinition({
	name: "move_page",
	description:
		"Move a page to a new zero-based position in the sidebar of the current workspace. Pages are ordered top to bottom.",
	inputSchema: z.object({
		pageId: pageIdSchema,
		position: z
			.number()
			.int()
			.min(0)
			.describe("Target zero-based position for the page."),
	}),
});

export const renamePageTool = toolDefinition({
	name: "rename_page",
	description: "Rename a page. Requires user approval.",
	needsApproval: true,
	inputSchema: z.object({ pageId: pageIdSchema, title: z.string().min(1) }),
});

export const deletePageTool = toolDefinition({
	name: "delete_page",
	description: "Move a page to the trash. Requires user approval.",
	needsApproval: true,
	inputSchema: z.object({ pageId: pageIdSchema }),
});

export const updatePageTool = toolDefinition({
	name: "update_page",
	description:
		"Replace the entire content of a Markdown page. Requires user approval and the page must be open.",
	needsApproval: true,
	inputSchema: z.object({
		pageId: pageIdSchema,
		content: z.string().describe("New Markdown content for the page."),
	}),
});

export const createCardTool = toolDefinition({
	name: "create_card",
	description:
		"Create a card on the open kanban board, in the column whose title or id you pass.",
	inputSchema: z.object({
		pageId: pageIdSchema,
		column: z.string().min(1).describe("Column title or id."),
		title: z.string().min(1),
		description: z.string().default(""),
	}),
});

export const moveCardTool = toolDefinition({
	name: "move_card",
	description: "Move a card to another column on the open kanban board.",
	inputSchema: z.object({
		pageId: pageIdSchema,
		cardId: z.string().min(1),
		column: z.string().min(1).describe("Destination column title or id."),
	}),
});

export const updateCardTool = toolDefinition({
	name: "update_card",
	description:
		"Edit a card on the open kanban board. Only the fields you pass are changed; read_board gives the card ids.",
	inputSchema: z.object({
		pageId: pageIdSchema,
		cardId: z.string().min(1).describe("Id of the card to edit."),
		title: z.string().min(1).optional().describe("New title."),
		description: z.string().optional().describe("New description."),
		dueDate: z
			.string()
			.nullable()
			.optional()
			.describe("New ISO due date, or null to clear it."),
	}),
});

export const deleteCardTool = toolDefinition({
	name: "delete_card",
	description:
		"Delete a card from the open kanban board. Requires user approval.",
	needsApproval: true,
	inputSchema: z.object({
		pageId: pageIdSchema,
		cardId: z.string().min(1).describe("Id of the card to delete."),
	}),
});

export const setCardTagsTool = toolDefinition({
	name: "set_card_tags",
	description:
		"Replace the tags on a card of the open kanban board. Tags are matched by name or id; read_board shows the tags each card already has. Requires user approval.",
	needsApproval: true,
	inputSchema: z.object({
		pageId: pageIdSchema,
		cardId: z.string().min(1).describe("Id of the card to tag."),
		tags: z
			.array(z.string().min(1))
			.describe("Tag names or ids. This replaces the card's current tags."),
	}),
});

export const assignCardTool = toolDefinition({
	name: "assign_card",
	description:
		"Replace the assignees of a card on the open kanban board. Members are matched by name, email or id; use read_board to see the members already assigned.",
	inputSchema: z.object({
		pageId: pageIdSchema,
		cardId: z.string().min(1).describe("Id of the card to assign."),
		assignees: z
			.array(z.string().min(1))
			.describe(
				"Member names, emails or ids. This replaces the card's current assignees.",
			),
	}),
});

export const addTableRowTool = toolDefinition({
	name: "add_table_row",
	description:
		"Add a row to the open table page. Values are keyed by column label or accessor.",
	inputSchema: z.object({
		pageId: pageIdSchema,
		values: z
			.record(z.string(), z.string())
			.default({})
			.describe("Cell values keyed by column label or accessor."),
	}),
});

export const updateTableRowTool = toolDefinition({
	name: "update_table_row",
	description:
		"Change cell values in an existing row of the open table page. Only the cells you pass are changed. Use row ids from read_table.",
	inputSchema: z.object({
		pageId: pageIdSchema,
		rowId: z.string().min(1).describe("Id of the row to update."),
		values: z
			.record(z.string(), z.string())
			.refine(
				(values) => Object.keys(values).length > 0,
				"Pass at least one cell value.",
			)
			.describe("New cell values keyed by column label or accessor."),
	}),
});

export const deleteTableRowsTool = toolDefinition({
	name: "delete_table_rows",
	description:
		"Delete existing rows from the open table page. Use it to remove empty or unwanted rows. Requires user approval.",
	needsApproval: true,
	inputSchema: z.object({
		pageId: pageIdSchema,
		rowIds: z
			.array(z.string().min(1))
			.min(1)
			.describe("Row ids to delete, as returned by read_table."),
	}),
});

export const addTableColumnTool = toolDefinition({
	name: "add_table_column",
	description: "Add a column to the open table page.",
	inputSchema: z.object({
		pageId: pageIdSchema,
		label: z.string().min(1).describe("Header label for the new column."),
	}),
});

export const renameTableColumnTool = toolDefinition({
	name: "rename_table_column",
	description:
		"Rename (edit the header of) a column on the open table page. This edits the real header instead of adding a header row.",
	inputSchema: z.object({
		pageId: pageIdSchema,
		column: z.string().min(1).describe("Column label or accessor to rename."),
		newLabel: z.string().min(1).describe("New header label."),
	}),
});

export const deleteTableColumnTool = toolDefinition({
	name: "delete_table_column",
	description:
		"Delete a column and its values from the open table page. Requires user approval.",
	needsApproval: true,
	inputSchema: z.object({
		pageId: pageIdSchema,
		column: z.string().min(1).describe("Column label or accessor to delete."),
	}),
});

export const moveTableColumnTool = toolDefinition({
	name: "move_table_column",
	description:
		"Move a column of the open table page to a new zero-based position. Columns are ordered left to right.",
	inputSchema: z.object({
		pageId: pageIdSchema,
		column: z.string().min(1).describe("Column label or accessor to move."),
		position: z
			.number()
			.int()
			.min(0)
			.describe("Target zero-based position index for the column."),
	}),
});

export const clearTableRowsTool = toolDefinition({
	name: "clear_table_rows",
	description:
		"Delete every row of the open table page while keeping its columns. Requires user approval.",
	needsApproval: true,
	inputSchema: z.object({ pageId: pageIdSchema }),
});

export const createKanbanColumnTool = toolDefinition({
	name: "create_kanban_column",
	description:
		"Add a new column to an open kanban board. The board must be open in the editor.",
	inputSchema: z.object({
		pageId: pageIdSchema,
		title: z.string().min(1).describe("Title for the new column."),
		color: z
			.string()
			.optional()
			.describe("Hex or CSS color string for the column accent (optional)."),
	}),
});

export const moveKanbanColumnTool = toolDefinition({
	name: "move_kanban_column",
	description:
		"Move a column to a new position (index) on an open kanban board.",
	inputSchema: z.object({
		pageId: pageIdSchema,
		column: z.string().min(1).describe("Column title or id to move."),
		position: z
			.number()
			.int()
			.min(0)
			.describe("Target zero-based position index for the column."),
	}),
});

export const updateKanbanColumnTool = toolDefinition({
	name: "update_kanban_column",
	description:
		"Rename a column or change its accent color on the open kanban board. Only the fields you pass are changed.",
	inputSchema: z.object({
		pageId: pageIdSchema,
		column: z.string().min(1).describe("Column title or id to change."),
		title: z.string().min(1).optional().describe("New column title."),
		color: z.string().optional().describe("New hex or CSS accent color."),
	}),
});

export const deleteKanbanColumnTool = toolDefinition({
	name: "delete_kanban_column",
	description:
		"Delete a column and every card in it from the open kanban board. Requires user approval.",
	needsApproval: true,
	inputSchema: z.object({
		pageId: pageIdSchema,
		column: z.string().min(1).describe("Column title or id to delete."),
	}),
});

export const workspaceToolDefinitions = [
	listPagesTool,
	readPageTool,
	readBoardTool,
	readTableTool,
	searchWorkspaceTool,
	navigateToPageTool,
	openCardTool,
	createPageTool,
	movePageTool,
	renamePageTool,
	deletePageTool,
	updatePageTool,
	createCardTool,
	updateCardTool,
	moveCardTool,
	deleteCardTool,
	setCardTagsTool,
	assignCardTool,
	addTableRowTool,
	updateTableRowTool,
	deleteTableRowsTool,
	clearTableRowsTool,
	addTableColumnTool,
	renameTableColumnTool,
	deleteTableColumnTool,
	moveTableColumnTool,
	createKanbanColumnTool,
	updateKanbanColumnTool,
	moveKanbanColumnTool,
	deleteKanbanColumnTool,
];
