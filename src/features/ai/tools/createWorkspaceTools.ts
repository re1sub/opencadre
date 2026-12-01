import type { AnyClientTool } from "@tanstack/ai/client";
import type { VaultApi } from "#/features/crypto/VaultProvider";
import type { Tag } from "#/features/tags/types";
import type {
	Page,
	PageKind,
	WorkspaceMember,
} from "#/features/workspace/types";
import { getPageToolController } from "../pageToolBridge";
import {
	addTableColumnTool,
	addTableRowTool,
	assignCardTool,
	clearTableRowsTool,
	createCardTool,
	createKanbanColumnTool,
	createPageTool,
	deleteCardTool,
	deleteKanbanColumnTool,
	deletePageTool,
	deleteTableColumnTool,
	deleteTableRowsTool,
	listPagesTool,
	moveCardTool,
	moveKanbanColumnTool,
	movePageTool,
	moveTableColumnTool,
	navigateToPageTool,
	openCardTool,
	readBoardTool,
	readPageTool,
	readTableTool,
	renamePageTool,
	renameTableColumnTool,
	searchWorkspaceTool,
	setCardTagsTool,
	updateCardTool,
	updateKanbanColumnTool,
	updatePageTool,
	updateTableRowTool,
} from "./definitions";
import {
	formatBoard,
	formatTable,
	parseTableContent,
	sanitizeContextText,
	truncate,
} from "./format";
import { loadBoardColumns } from "./kanbanData";
import {
	searchWorkspace,
	type WorkspaceSearchDocument,
} from "./searchWorkspace";

const MAX_PAGE_CHARS = 20_000;
const MAX_TABLE_ROWS = 200;
const MAX_SEARCH_HITS = 20;
const MAX_SEARCH_BOARDS = 25;

export interface WorkspaceToolsContext {
	workspaceId: () => string;
	pages: () => Page[];
	activePageId: () => string | null;
	vault: VaultApi;
	tags: () => Tag[];
	members: () => WorkspaceMember[];
	addPage: (
		kind: PageKind,
		title: string,
		content?: string,
	) => Promise<Page | undefined>;
	reorderPage: (pageId: string, position: number) => Promise<void>;
	openPage: (pageId: string, options?: { cardId?: string }) => void;
	renamePage: (pageId: string, title: string) => Promise<void>;
	deletePage: (pageId: string) => Promise<void>;
}

const failure = (error: string) => ({ ok: false as const, error });

const errorMessage = (error: unknown): string =>
	error instanceof Error ? error.message : "Unexpected error";

const pageSummary = (page: Page) => ({
	id: page.id,
	title: page.title,
	kind: page.kind,
	updatedAt: page.updatedAt,
});

const pageNotFound = (pageId: string) =>
	failure(`No page with id "${pageId}". Call list_pages to get the page ids.`);

const DEFAULT_TABLE_COLUMNS = ["Column 1", "Column 2", "Column 3"];

const buildTableContent = (
	columns: string[] | undefined,
	rows: string[][] | undefined,
): string => {
	const labels =
		columns && columns.length > 0 ? columns : DEFAULT_TABLE_COLUMNS;
	const accessors = labels.map((_, index) => `col_${index + 1}`);

	return JSON.stringify({
		columns: labels.map((label, index) => ({
			accessor: accessors[index],
			label,
			width: 200,
		})),
		rows: (rows ?? []).map((cells, rowIndex) => {
			const row: Record<string, string> = { id: `row_${rowIndex + 1}` };
			for (const [index, accessor] of accessors.entries()) {
				row[accessor] = cells[index] ?? "";
			}
			return row;
		}),
	});
};

export function createWorkspaceTools(
	context: WorkspaceToolsContext,
): AnyClientTool[] {
	const findPage = (pageId: string) =>
		context.pages().find((page) => page.id === pageId);

	const describePage = async (page: Page): Promise<string> => {
		if (page.kind === "table") {
			const table = parseTableContent(page.content);
			return table ? formatTable(table) : "(empty table)";
		}
		if (page.kind === "kanban") {
			const columns = await loadBoardColumns(
				context.vault,
				context.workspaceId(),
				page.id,
			);
			return formatBoard(columns);
		}
		return page.content;
	};

	const collectDocuments = async (
		pageKind?: PageKind,
	): Promise<WorkspaceSearchDocument[]> => {
		const documents: WorkspaceSearchDocument[] = [];
		let boardsLoaded = 0;

		for (const page of context.pages()) {
			if (pageKind && page.kind !== pageKind) continue;

			const base = {
				pageId: page.id,
				pageTitle: page.title,
				pageKind: page.kind,
			};

			if (page.kind === "markdown") {
				if (page.content.trim()) {
					documents.push({ ...base, source: "text", text: page.content });
				}
				continue;
			}

			if (page.kind === "table") {
				const table = parseTableContent(page.content);
				if (!table) continue;
				if (table.columns.length > 0) {
					documents.push({
						...base,
						source: "column",
						sourceLabel: "columns",
						text: table.columns
							.map((column) => column.label || column.accessor)
							.join(" | "),
					});
				}
				for (const row of table.rows) {
					const cells = table.columns.map((column) => {
						const value = row[column.accessor];
						return value == null ? "" : String(value);
					});
					documents.push({
						...base,
						source: "cell",
						sourceLabel: `row ${row.id}`,
						text: cells.filter(Boolean).join(" | "),
					});
				}
				continue;
			}

			if (boardsLoaded >= MAX_SEARCH_BOARDS) continue;
			boardsLoaded += 1;
			try {
				const columns = await loadBoardColumns(
					context.vault,
					context.workspaceId(),
					page.id,
				);
				for (const column of columns) {
					documents.push({
						...base,
						source: "column",
						sourceLabel: column.title,
						text: column.title,
					});
					for (const card of column.cards) {
						documents.push({
							...base,
							source: "card",
							sourceLabel: card.title,
							text: `${card.title}\n${card.description}`,
						});
					}
				}
			} catch {
				// A board that cannot be decrypted simply contributes no documents.
			}
		}

		return documents;
	};

	const listPages = listPagesTool.client(() => {
		return {
			ok: true as const,
			pages: context
				.pages()
				.map((page, position) => ({ ...pageSummary(page), position })),
		};
	});

	const readPage = readPageTool.client(async ({ pageId }) => {
		const page = findPage(pageId);
		if (!page) return pageNotFound(pageId);

		try {
			const raw = sanitizeContextText(await describePage(page));
			return {
				ok: true as const,
				page: pageSummary(page),
				content: truncate(raw || "(empty)", MAX_PAGE_CHARS),
				truncated: raw.length > MAX_PAGE_CHARS,
			};
		} catch (error) {
			return failure(errorMessage(error));
		}
	});

	const readBoard = readBoardTool.client(async ({ pageId }) => {
		const page = findPage(pageId);
		if (!page) return pageNotFound(pageId);
		if (page.kind !== "kanban") {
			return failure(
				`"${page.title}" is a ${page.kind} page, not a kanban board.`,
			);
		}

		try {
			const columns = await loadBoardColumns(
				context.vault,
				context.workspaceId(),
				page.id,
			);
			const tagName = (tagId: string) =>
				context.tags().find((tag) => tag.id === tagId)?.name ?? tagId;
			const memberName = (memberId: string) =>
				context.members().find((member) => member.id === memberId)?.name ??
				memberId;

			return {
				ok: true as const,
				page: pageSummary(page),
				availableTags: context.tags().map((tag) => tag.name),
				members: context.members().map((member) => member.name),
				columns: columns.map((column) => ({
					id: column.id,
					title: column.title,
					cards: column.cards.map((card) => ({
						id: card.id,
						title: card.title,
						description: card.description,
						dueDate: card.dueDate ?? null,
						tags: (card.tagIds ?? []).map(tagName),
						assignees: (card.assigneeIds ?? []).map(memberName),
					})),
				})),
			};
		} catch (error) {
			return failure(errorMessage(error));
		}
	});

	const readTable = readTableTool.client(({ pageId }) => {
		const page = findPage(pageId);
		if (!page) return pageNotFound(pageId);
		if (page.kind !== "table") {
			return failure(`"${page.title}" is a ${page.kind} page, not a table.`);
		}

		const table = parseTableContent(page.content);
		if (!table) return failure(`"${page.title}" has no readable table data.`);

		return {
			ok: true as const,
			page: pageSummary(page),
			columns: table.columns.map((column) => ({
				accessor: column.accessor,
				label: column.label,
			})),
			rows: table.rows.slice(0, MAX_TABLE_ROWS),
			truncated: table.rows.length > MAX_TABLE_ROWS,
		};
	});

	const searchWorkspaceToolClient = searchWorkspaceTool.client(
		async ({ query, pageKind }) => {
			const documents = await collectDocuments(pageKind);
			const hits = searchWorkspace(documents, query, {
				limit: MAX_SEARCH_HITS,
				...(pageKind ? { pageKind } : {}),
			});

			return {
				ok: true as const,
				query,
				hits,
				truncated: hits.length === MAX_SEARCH_HITS,
			};
		},
	);

	// Navigation accepts a title as well as an id so "go to Cats Tasks" works
	// without a list_pages round trip.
	const findNavigationTarget = (reference: string) =>
		findPage(reference) ??
		context
			.pages()
			.find((page) => page.title.toLowerCase() === reference.toLowerCase());

	const navigateToPage = navigateToPageTool.client(({ pageId }) => {
		const page = findNavigationTarget(pageId);
		if (!page) return pageNotFound(pageId);

		context.openPage(page.id);
		return {
			ok: true as const,
			message: `Opened "${page.title}".`,
		};
	});

	const openCard = openCardTool.client(async ({ pageId, cardId }) => {
		const page = findNavigationTarget(pageId);
		if (!page) return pageNotFound(pageId);
		if (page.kind !== "kanban") {
			return failure(`"${page.title}" is not a kanban board.`);
		}

		let cardTitle = cardId;
		try {
			const columns = await loadBoardColumns(
				context.vault,
				context.workspaceId(),
				page.id,
			);
			const card = columns
				.flatMap((column) => column.cards)
				.find((entry) => entry.id === cardId);
			if (!card) {
				return failure(
					`No card with id "${cardId}" on "${page.title}". Read the board to get card ids.`,
				);
			}
			cardTitle = card.title;
		} catch {
			// Opening the board is still useful if the cards cannot be read.
		}

		context.openPage(page.id, { cardId });
		return {
			ok: true as const,
			message: `Opened "${page.title}" and focused card "${cardTitle}".`,
		};
	});

	const createPage = createPageTool.client(
		async ({ title, kind, content, columns, rows }) => {
			const pageKind = kind ?? "markdown";
			const initialContent =
				pageKind === "table"
					? buildTableContent(columns, rows)
					: pageKind === "markdown"
						? content
						: undefined;

			try {
				const page = await context.addPage(pageKind, title, initialContent);
				if (!page) return failure("The page could not be created.");
				return { ok: true as const, page: pageSummary(page) };
			} catch (error) {
				return failure(errorMessage(error));
			}
		},
	);

	const movePage = movePageTool.client(async ({ pageId, position }) => {
		const page = findPage(pageId);
		if (!page) return pageNotFound(pageId);

		const pageCount = context.pages().length;
		const target = Math.max(0, Math.min(position, Math.max(0, pageCount - 1)));

		try {
			await context.reorderPage(pageId, target);
			const order = context
				.pages()
				.map((entry, index) => `${index + 1}. ${entry.title}`)
				.join(", ");
			return {
				ok: true as const,
				message: `Moved "${page.title}" to position ${target}. Sidebar order is now: ${order}.`,
			};
		} catch (error) {
			return failure(errorMessage(error));
		}
	});

	const renamePage = renamePageTool.client(async ({ pageId, title }) => {
		const page = findPage(pageId);
		if (!page) return pageNotFound(pageId);

		try {
			await context.renamePage(pageId, title);
			return {
				ok: true as const,
				message: `Renamed "${page.title}" to "${title}".`,
			};
		} catch (error) {
			return failure(errorMessage(error));
		}
	});

	const deletePage = deletePageTool.client(async ({ pageId }) => {
		const page = findPage(pageId);
		if (!page) return pageNotFound(pageId);

		try {
			await context.deletePage(pageId);
			return {
				ok: true as const,
				message: `Moved "${page.title}" to the trash.`,
			};
		} catch (error) {
			return failure(errorMessage(error));
		}
	});

	const updatePage = updatePageTool.client(async ({ pageId, content }) => {
		const page = findPage(pageId);
		if (!page) return pageNotFound(pageId);
		if (page.kind !== "markdown") {
			return failure("Only Markdown pages can be rewritten in place.");
		}

		const controller = getPageToolController(pageId);
		if (!controller) {
			return failure(
				`Open "${page.title}" in the editor before asking me to rewrite it.`,
			);
		}

		return controller.mutate({ type: "markdown.replace", content });
	});

	const createCard = createCardTool.client(
		async ({ pageId, column, title, description }) => {
			const page = findPage(pageId);
			if (!page) return pageNotFound(pageId);
			if (page.kind !== "kanban") {
				return failure(`"${page.title}" is not a kanban board.`);
			}

			const controller = getPageToolController(pageId);
			if (!controller) {
				return failure(`Open "${page.title}" before adding cards to it.`);
			}

			return controller.mutate({
				type: "kanban.createCard",
				column,
				title,
				description: description ?? "",
			});
		},
	);

	const moveCard = moveCardTool.client(async ({ pageId, cardId, column }) => {
		const page = findPage(pageId);
		if (!page) return pageNotFound(pageId);
		if (page.kind !== "kanban") {
			return failure(`"${page.title}" is not a kanban board.`);
		}

		const controller = getPageToolController(pageId);
		if (!controller) {
			return failure(`Open "${page.title}" before moving its cards.`);
		}

		return controller.mutate({ type: "kanban.moveCard", cardId, column });
	});

	const updateCard = updateCardTool.client(
		async ({ pageId, cardId, title, description, dueDate }) => {
			const page = findPage(pageId);
			if (!page) return pageNotFound(pageId);
			if (page.kind !== "kanban") {
				return failure(`"${page.title}" is not a kanban board.`);
			}

			const controller = getPageToolController(pageId);
			if (!controller) {
				return failure(`Open "${page.title}" before editing its cards.`);
			}

			return controller.mutate({
				type: "kanban.updateCard",
				cardId,
				...(title !== undefined ? { title } : {}),
				...(description !== undefined ? { description } : {}),
				...(dueDate !== undefined ? { dueDate } : {}),
			});
		},
	);

	const setCardTags = setCardTagsTool.client(
		async ({ pageId, cardId, tags }) => {
			const page = findPage(pageId);
			if (!page) return pageNotFound(pageId);
			if (page.kind !== "kanban") {
				return failure(`"${page.title}" is not a kanban board.`);
			}

			const controller = getPageToolController(pageId);
			if (!controller) {
				return failure(`Open "${page.title}" before tagging its cards.`);
			}

			return controller.mutate({
				type: "kanban.setCardTags",
				cardId,
				tags,
			});
		},
	);

	const assignCard = assignCardTool.client(
		async ({ pageId, cardId, assignees }) => {
			const page = findPage(pageId);
			if (!page) return pageNotFound(pageId);
			if (page.kind !== "kanban") {
				return failure(`"${page.title}" is not a kanban board.`);
			}

			const controller = getPageToolController(pageId);
			if (!controller) {
				return failure(`Open "${page.title}" before assigning its cards.`);
			}

			return controller.mutate({
				type: "kanban.setCardAssignees",
				cardId,
				assignees,
			});
		},
	);

	const deleteCard = deleteCardTool.client(async ({ pageId, cardId }) => {
		const page = findPage(pageId);
		if (!page) return pageNotFound(pageId);
		if (page.kind !== "kanban") {
			return failure(`"${page.title}" is not a kanban board.`);
		}

		const controller = getPageToolController(pageId);
		if (!controller) {
			return failure(`Open "${page.title}" before deleting its cards.`);
		}

		return controller.mutate({ type: "kanban.deleteCard", cardId });
	});

	const addTableRow = addTableRowTool.client(({ pageId, values }) => {
		const page = findPage(pageId);
		if (!page) return pageNotFound(pageId);
		if (page.kind !== "table") {
			return failure(`"${page.title}" is not a table.`);
		}

		const controller = getPageToolController(pageId);
		if (!controller) {
			return failure(`Open "${page.title}" before adding rows to it.`);
		}

		return controller.mutate({ type: "table.addRow", values: values ?? {} });
	});

	const updateTableRow = updateTableRowTool.client(
		({ pageId, rowId, values }) => {
			const page = findPage(pageId);
			if (!page) return pageNotFound(pageId);
			if (page.kind !== "table") {
				return failure(`"${page.title}" is not a table.`);
			}

			const controller = getPageToolController(pageId);
			if (!controller) {
				return failure(`Open "${page.title}" before editing its rows.`);
			}

			return controller.mutate({ type: "table.updateRow", rowId, values });
		},
	);

	const deleteTableRows = deleteTableRowsTool.client(({ pageId, rowIds }) => {
		const page = findPage(pageId);
		if (!page) return pageNotFound(pageId);
		if (page.kind !== "table") {
			return failure(`"${page.title}" is not a table.`);
		}

		const controller = getPageToolController(pageId);
		if (!controller) {
			return failure(`Open "${page.title}" before deleting its rows.`);
		}

		return controller.mutate({ type: "table.deleteRows", rowIds });
	});

	const clearTableRows = clearTableRowsTool.client(({ pageId }) => {
		const page = findPage(pageId);
		if (!page) return pageNotFound(pageId);
		if (page.kind !== "table") {
			return failure(`"${page.title}" is not a table.`);
		}

		const controller = getPageToolController(pageId);
		if (!controller) {
			return failure(`Open "${page.title}" before clearing its rows.`);
		}

		return controller.mutate({ type: "table.clearRows" });
	});

	const addTableColumn = addTableColumnTool.client(({ pageId, label }) => {
		const page = findPage(pageId);
		if (!page) return pageNotFound(pageId);
		if (page.kind !== "table") {
			return failure(`"${page.title}" is not a table.`);
		}

		const controller = getPageToolController(pageId);
		if (!controller) {
			return failure(`Open "${page.title}" before adding columns to it.`);
		}

		return controller.mutate({ type: "table.addColumn", label });
	});

	const renameTableColumn = renameTableColumnTool.client(
		({ pageId, column, newLabel }) => {
			const page = findPage(pageId);
			if (!page) return pageNotFound(pageId);
			if (page.kind !== "table") {
				return failure(`"${page.title}" is not a table.`);
			}

			const controller = getPageToolController(pageId);
			if (!controller) {
				return failure(`Open "${page.title}" before renaming its columns.`);
			}

			return controller.mutate({
				type: "table.renameColumn",
				column,
				newLabel,
			});
		},
	);

	const deleteTableColumn = deleteTableColumnTool.client(
		({ pageId, column }) => {
			const page = findPage(pageId);
			if (!page) return pageNotFound(pageId);
			if (page.kind !== "table") {
				return failure(`"${page.title}" is not a table.`);
			}

			const controller = getPageToolController(pageId);
			if (!controller) {
				return failure(`Open "${page.title}" before deleting its columns.`);
			}

			return controller.mutate({ type: "table.deleteColumn", column });
		},
	);

	const moveTableColumn = moveTableColumnTool.client(
		({ pageId, column, position }) => {
			const page = findPage(pageId);
			if (!page) return pageNotFound(pageId);
			if (page.kind !== "table") {
				return failure(`"${page.title}" is not a table.`);
			}

			const controller = getPageToolController(pageId);
			if (!controller) {
				return failure(`Open "${page.title}" before moving its columns.`);
			}

			return controller.mutate({
				type: "table.moveColumn",
				column,
				position,
			});
		},
	);

	const createKanbanColumn = createKanbanColumnTool.client(
		({ pageId, title, color }) => {
			const page = findPage(pageId);
			if (!page) return pageNotFound(pageId);
			if (page.kind !== "kanban") {
				return failure(`"${page.title}" is not a kanban board.`);
			}

			const controller = getPageToolController(pageId);
			if (!controller) {
				return failure(`Open "${page.title}" before adding columns to it.`);
			}

			return controller.mutate({ type: "kanban.createColumn", title, color });
		},
	);

	const updateKanbanColumn = updateKanbanColumnTool.client(
		({ pageId, column, title, color }) => {
			const page = findPage(pageId);
			if (!page) return pageNotFound(pageId);
			if (page.kind !== "kanban") {
				return failure(`"${page.title}" is not a kanban board.`);
			}

			const controller = getPageToolController(pageId);
			if (!controller) {
				return failure(`Open "${page.title}" before editing its columns.`);
			}

			return controller.mutate({
				type: "kanban.renameColumn",
				column,
				...(title !== undefined ? { newTitle: title } : {}),
				...(color !== undefined ? { color } : {}),
			});
		},
	);

	const moveKanbanColumn = moveKanbanColumnTool.client(
		({ pageId, column, position }) => {
			const page = findPage(pageId);
			if (!page) return pageNotFound(pageId);
			if (page.kind !== "kanban") {
				return failure(`"${page.title}" is not a kanban board.`);
			}

			const controller = getPageToolController(pageId);
			if (!controller) {
				return failure(`Open "${page.title}" before moving columns on it.`);
			}

			return controller.mutate({ type: "kanban.moveColumn", column, position });
		},
	);

	const deleteKanbanColumn = deleteKanbanColumnTool.client(
		({ pageId, column }) => {
			const page = findPage(pageId);
			if (!page) return pageNotFound(pageId);
			if (page.kind !== "kanban") {
				return failure(`"${page.title}" is not a kanban board.`);
			}

			const controller = getPageToolController(pageId);
			if (!controller) {
				return failure(`Open "${page.title}" before deleting its columns.`);
			}

			return controller.mutate({ type: "kanban.deleteColumn", column });
		},
	);

	return [
		listPages,
		readPage,
		readBoard,
		readTable,
		searchWorkspaceToolClient,
		navigateToPage,
		openCard,
		createPage,
		movePage,
		renamePage,
		deletePage,
		updatePage,
		createCard,
		updateCard,
		moveCard,
		deleteCard,
		setCardTags,
		assignCard,
		addTableRow,
		updateTableRow,
		deleteTableRows,
		clearTableRows,
		addTableColumn,
		renameTableColumn,
		deleteTableColumn,
		moveTableColumn,
		createKanbanColumn,
		updateKanbanColumn,
		moveKanbanColumn,
		deleteKanbanColumn,
	] as AnyClientTool[];
}
