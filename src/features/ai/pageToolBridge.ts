import type { PageKind } from "#/features/workspace/types";

export type PageToolMutation =
	| {
			type: "kanban.createCard";
			column: string;
			title: string;
			description: string;
	  }
	| {
			type: "kanban.updateCard";
			cardId: string;
			title?: string;
			description?: string;
			dueDate?: string | null;
	  }
	| { type: "kanban.deleteCard"; cardId: string }
	| { type: "kanban.setCardTags"; cardId: string; tags: string[] }
	| { type: "kanban.setCardAssignees"; cardId: string; assignees: string[] }
	| { type: "kanban.moveCard"; cardId: string; column: string }
	| { type: "kanban.createColumn"; title: string; color?: string }
	| {
			type: "kanban.renameColumn";
			column: string;
			newTitle?: string;
			color?: string;
	  }
	| { type: "kanban.deleteColumn"; column: string }
	| { type: "kanban.moveColumn"; column: string; position: number }
	| { type: "table.addRow"; values: Record<string, string> }
	| {
			type: "table.updateRow";
			rowId: string;
			values: Record<string, string>;
	  }
	| { type: "table.deleteRows"; rowIds: string[] }
	| { type: "table.clearRows" }
	| { type: "table.addColumn"; label: string }
	| { type: "table.renameColumn"; column: string; newLabel: string }
	| { type: "table.deleteColumn"; column: string }
	| { type: "table.moveColumn"; column: string; position: number }
	| { type: "markdown.replace"; content: string };

export type PageToolMutationResult =
	| { ok: true; message?: string }
	| { ok: false; error: string };

export interface PageToolController {
	pageId: string;
	kind: PageKind;
	mutate: (
		mutation: PageToolMutation,
	) => Promise<PageToolMutationResult> | PageToolMutationResult;
}

/**
 * Page editors own their Yjs document, so writes proposed by the AI assistant
 * must run through the mounted editor instead of the database.
 */
const controllers = new Map<string, PageToolController>();

export const registerPageToolController = (
	controller: PageToolController,
): (() => void) => {
	controllers.set(controller.pageId, controller);
	return () => {
		if (controllers.get(controller.pageId) === controller) {
			controllers.delete(controller.pageId);
		}
	};
};

export const getPageToolController = (
	pageId: string,
): PageToolController | undefined => controllers.get(pageId);
