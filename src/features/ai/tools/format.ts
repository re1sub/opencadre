import type { Column } from "#/features/kanban/types";
import type { SerializedTable } from "#/features/table/types";

export const TRUNCATED_MARKER = "\n\n[... truncated ...]";

export const truncate = (value: string, maxChars: number): string => {
	const trimmed = value.trim();
	if (trimmed.length <= maxChars) return trimmed;
	const keep = Math.max(0, maxChars - TRUNCATED_MARKER.length);
	return `${trimmed.slice(0, keep)}${TRUNCATED_MARKER}`;
};

export const sanitizeContextText = (value: string): string =>
	value.replace(/<\/\s*workspace_context\s*>/gi, "[workspace_context closed]");

export const parseTableContent = (content: string): SerializedTable | null => {
	if (!content) return null;
	try {
		const parsed: unknown = JSON.parse(content);
		if (!parsed || typeof parsed !== "object") return null;
		const table = parsed as { columns?: unknown; rows?: unknown };
		if (!Array.isArray(table.columns) || !Array.isArray(table.rows)) {
			return null;
		}
		return parsed as SerializedTable;
	} catch {
		return null;
	}
};

export const formatTable = (table: SerializedTable): string => {
	if (table.columns.length === 0) return "(empty table)";
	const header = [
		"id",
		...table.columns.map((column) => column.label || column.accessor),
	].join(" | ");
	const rows = table.rows.map((row) =>
		[
			row.id,
			...table.columns.map((column) => {
				const value = row[column.accessor];
				return value == null ? "" : String(value);
			}),
		].join(" | "),
	);
	return [header, ...rows].join("\n");
};

export const formatBoard = (columns: Column[]): string => {
	if (columns.length === 0) return "(empty board)";
	return columns
		.map((column) => {
			const cards =
				column.cards.length === 0
					? "  (no cards)"
					: column.cards
							.map((card) => {
								const due = card.dueDate ? ` (due ${card.dueDate})` : "";
								const description = card.description
									? `: ${card.description}`
									: "";
								return `  - ${card.title}${description}${due} [id: ${card.id}]`;
							})
							.join("\n");
			return `# ${column.title} [id: ${column.id}]\n${cards}`;
		})
		.join("\n\n");
};
