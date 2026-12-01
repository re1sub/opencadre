import { Show } from "solid-js";
import {
	toolApprovalActions,
	toolCall,
	toolCallLabel,
	toolCallRow,
	toolCallState,
} from "../aiAssistantPanel.css";

export interface ToolCallView {
	id: string;
	name: string;
	state: string;
	input?: unknown;
	output?: unknown;
	approvalId?: string;
	approved?: boolean;
}

interface AiToolCallProps {
	tool: ToolCallView;
	onApprove?: (approvalId: string, approved: boolean) => void;
}

const TOOL_LABELS: Record<string, string> = {
	list_pages: "Listed pages",
	read_page: "Read page",
	read_board: "Read board",
	read_table: "Read table",
	search_workspace: "Searched the workspace",
	navigate_to_page: "Opened page",
	open_card: "Opened card",
	create_page: "Created page",
	move_page: "Moved page",
	rename_page: "Renamed page",
	delete_page: "Deleted page",
	update_page: "Rewrote page",
	create_card: "Created card",
	update_card: "Updated card",
	move_card: "Moved card",
	delete_card: "Deleted card",
	set_card_tags: "Tagged card",
	assign_card: "Assigned card",
	create_kanban_column: "Created kanban column",
	update_kanban_column: "Updated kanban column",
	move_kanban_column: "Moved kanban column",
	delete_kanban_column: "Deleted kanban column",
	add_table_row: "Added table row",
	update_table_row: "Updated table row",
	delete_table_rows: "Deleted table rows",
	clear_table_rows: "Cleared table rows",
	add_table_column: "Added table column",
	rename_table_column: "Renamed table column",
	delete_table_column: "Deleted table column",
	move_table_column: "Moved table column",
};

const inputRecord = (
	tool: ToolCallView,
): Record<string, unknown> | undefined =>
	tool.input && typeof tool.input === "object"
		? (tool.input as Record<string, unknown>)
		: undefined;

export const toolLabel = (tool: ToolCallView): string =>
	TOOL_LABELS[tool.name] ?? tool.name;

export const describeTool = (tool: ToolCallView): string => {
	const input = inputRecord(tool);

	if (tool.name === "search_workspace" && typeof input?.query === "string") {
		return `Searching for "${input.query}"`;
	}
	if (tool.name === "create_card" && typeof input?.title === "string") {
		return `Creating card "${input.title}"`;
	}
	if (tool.name === "move_card" && typeof input?.column === "string") {
		return `Moving a card to "${input.column}"`;
	}
	if (tool.name === "update_card" && typeof input?.cardId === "string") {
		return "Updating card";
	}
	if (tool.name === "move_table_column" && typeof input?.column === "string") {
		return `Moving column "${input.column}"`;
	}
	if (
		tool.name === "rename_table_column" &&
		typeof input?.newLabel === "string"
	) {
		return `Renaming column to "${input.newLabel}"`;
	}

	return toolLabel(tool);
};

const describeState = (tool: ToolCallView): string => {
	const output =
		tool.output && typeof tool.output === "object"
			? (tool.output as {
					ok?: boolean;
					error?: string;
					message?: string;
					hits?: unknown[];
					pages?: unknown[];
				})
			: undefined;

	if (output?.ok === false) return output.error ?? "Failed";
	if (tool.state === "error") return "Failed";
	if (tool.state === "approval-requested") return "Needs approval";
	if (tool.state === "approval-responded") return "Approved";
	if (tool.state !== "complete") {
		return tool.state === "input-complete" ? "Running…" : "Starting…";
	}

	if (Array.isArray(output?.hits)) {
		return `${output.hits.length} ${output.hits.length === 1 ? "hit" : "hits"}`;
	}
	if (Array.isArray(output?.pages)) {
		return `${output.pages.length} ${output.pages.length === 1 ? "page" : "pages"}`;
	}
	if (typeof output?.message === "string") return output.message;

	return "Done";
};

export const isPendingApproval = (tool: ToolCallView): boolean =>
	tool.state === "approval-requested" &&
	Boolean(tool.approvalId) &&
	tool.approved === undefined;

const AiToolCall = (props: AiToolCallProps) => {
	return (
		<div class={toolCall}>
			<div class={toolCallRow}>
				<span class={toolCallLabel}>{describeTool(props.tool)}</span>
				<span class={toolCallState}>{describeState(props.tool)}</span>
			</div>
			<Show when={isPendingApproval(props.tool)}>
				<div class={toolApprovalActions}>
					<wa-button
						type="button"
						size="s"
						variant="brand"
						appearance="filled"
						onClick={() => {
							if (!props.tool.approvalId) return;
							props.onApprove?.(props.tool.approvalId, true);
						}}
					>
						Approve
					</wa-button>
					<wa-button
						type="button"
						size="s"
						variant="neutral"
						appearance="outlined"
						onClick={() => {
							if (!props.tool.approvalId) return;
							props.onApprove?.(props.tool.approvalId, false);
						}}
					>
						Reject
					</wa-button>
				</div>
			</Show>
		</div>
	);
};

export default AiToolCall;
