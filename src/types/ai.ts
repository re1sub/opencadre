export interface EntityContext {
	type: "page" | "card";
	id: string;
	pageId?: string;
}

export interface AiPageContext {
	title?: string;
	content?: string;
	selection?: string;
}

export interface AiWorkspacePageContext {
	id?: string;
	title: string;
	kind: "markdown" | "kanban" | "table";
	content: string;
	current?: boolean;
	updatedAt?: string;
}

export interface AiWorkspaceContext {
	kind: "workspace";
	workspaceName?: string;
	pages: AiWorkspacePageContext[];
}
