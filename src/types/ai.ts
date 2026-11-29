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
