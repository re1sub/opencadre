import type {
	CellValue,
	ColumnDef,
	RowSelectionChangeProps,
	SolidColumnDef,
	TableAPI,
} from "@simple-table/solid";
import { SimpleTable } from "@simple-table/solid";
import {
	createEffect,
	createMemo,
	createSignal,
	onCleanup,
	Show,
} from "solid-js";
import "@simple-table/solid/styles.css";
import * as Y from "yjs";
import { registerPageToolController } from "#/features/ai/pageToolBridge";
import EditableHeader from "#/features/table/components/EditableHeader";
import { RowActions } from "#/features/table/components/RowActions";
import { TableToolbar } from "#/features/table/components/TableToolbar";
import { TABLE_ICONS } from "#/features/table/constants/constants";
import { INITIAL_COLUMNS, INITIAL_ROWS } from "#/features/table/constants/data";
import { useCsv } from "#/features/table/hooks/useCsv";
import { useTableActions } from "#/features/table/hooks/useTableActions";
import { tablePage } from "#/features/table/tablePage.css";
import type {
	GridRow,
	SerializedColumn,
	SerializedTable,
} from "#/features/table/types";
import ConfirmDialog from "#/features/ui/ConfirmDialog";
import { useTheme } from "#/theme/ThemeProvider";
import { uid } from "#/utils/misc";
import { useDebouncedPush } from "#/utils/realtime/useDebouncedPush";
import { toSlug } from "#/utils/string";
import type { YjsUpdateOrigin } from "#/utils/yjs/types";
import { useYjsDoc } from "#/utils/yjs/useYjsDoc";
import { initTableDoc, mutateTableDoc, parseTableDoc } from "./hooks/tableYjs";

const ADD_COL_ACCESSOR = "__add_column__";

interface TablePageProps {
	pageId?: string;
	workspaceId?: string;
	content?: string;
	onChangeContent?: (content: string) => void;
	title?: string;
}

const parseTableContent = (content: string): SerializedTable | null => {
	if (!content) return null;
	try {
		const parsed = JSON.parse(content);
		if (parsed && Array.isArray(parsed.columns) && Array.isArray(parsed.rows)) {
			return parsed;
		}
		return null;
	} catch {
		return null;
	}
};

const TablePage = (props: TablePageProps) => {
	const { theme } = useTheme();
	const [columns, setColumns] = createSignal<SolidColumnDef<GridRow>[]>([]);
	const [rows, setRows] = createSignal<GridRow[]>([]);
	const [selectedRows, setSelectedRows] = createSignal<Set<string>>(new Set());
	const [isLoading, setIsLoading] = createSignal(true);

	const yjs = useYjsDoc({
		entityType: () => "table",
		entityId: () => props.pageId ?? "",
		workspaceId: () => props.workspaceId ?? "",
	});

	const { setPush, push } = useDebouncedPush(400);

	let lastValue = props.content ?? "";
	const [pendingAction, setPendingAction] = createSignal<{
		label: string;
		message: string;
		onConfirm: () => void;
	} | null>(null);

	let containerRef!: HTMLDivElement;
	let fileInputRef!: HTMLInputElement;

	let tableApi: TableAPI<GridRow> | undefined;

	createEffect(() => {
		setPush(() => {
			const serialized: SerializedTable = {
				columns: columns().map((c) => ({
					accessor: c.accessor as string,
					label: c.label ?? "",
					width: Number(c.width) || 200,
				})),
				rows: rows(),
			};
			lastValue = JSON.stringify(serialized);
			props.onChangeContent?.(lastValue);
		});
	});

	const makeColumnDef = (
		accessor: string,
		label: string,
		width = 200,
	): SolidColumnDef<GridRow> => ({
		accessor,
		label,
		width,
		sortable: false,
		editable: true,
		headerRenderer: (props) => (
			<EditableHeader
				header={props.header}
				components={props.components}
				onHeaderEdit={actions.handleHeaderEdit}
				onColumnDelete={handleColumnDelete}
				onColumnDuplicate={actions.handleColumnDuplicate}
			/>
		),
	});

	const actions = useTableActions(
		columns,
		rows,
		yjs.doc,
		setSelectedRows,
		() => tableApi,
	);

	const csv = useCsv(yjs.doc);

	const exportCsv = () => {
		tableApi?.exportToCSV({
			filename: `${toSlug(props.title ?? "table")}.csv`,
		});
	};

	const handleColumnDelete = (header: ColumnDef<GridRow, CellValue>) => {
		const col = columns().find((c) => c.accessor === header.accessor);
		if (!col) return;
		setPendingAction({
			label: "Delete column",
			message: `Delete column "${col.label ?? col.accessor}"? Its values are removed from every row.`,
			onConfirm: () => actions.deleteColumnDef(col),
		});
	};

	const addColumn = () => {
		const doc = yjs.doc();
		if (!doc) return;
		const nextColumnNumber = columns().length + 1;
		const accessor = `col_${nextColumnNumber}`;

		mutateTableDoc(doc, ({ colOrder, colsMap, rowOrder, rowsMap }) => {
			const cMap = new Y.Map<string | number>();
			cMap.set("accessor", accessor);
			cMap.set("label", `Column ${nextColumnNumber}`);
			cMap.set("width", 200);
			colsMap.set(accessor, cMap);
			colOrder.insert(colOrder.length, [accessor]);

			for (const rId of rowOrder) {
				const rMap = rowsMap.get(rId);
				if (rMap) rMap.set(accessor, "");
			}
		});
	};

	createEffect(() => {
		const pageId = props.pageId;
		const doc = yjs.doc();
		if (!pageId || !doc) return;

		const findTableColumn = (reference: string) =>
			columns().find(
				(column) =>
					String(column.accessor) === reference ||
					String(column.accessor).toLowerCase() === reference.toLowerCase() ||
					(column.label ?? "").toLowerCase() === reference.toLowerCase(),
			);

		const columnNotFound = (reference: string) => ({
			ok: false as const,
			error: `No column named "${reference}". Columns: ${
				columns()
					.map((column) => column.label || column.accessor)
					.join(", ") || "none"
			}.`,
		});

		const unregister = registerPageToolController({
			pageId,
			kind: "table",
			mutate: (mutation) => {
				if (mutation.type === "table.addColumn") {
					const existing = new Set(
						columns().map((column) => String(column.accessor)),
					);
					let nextNumber = columns().length + 1;
					let accessor = `col_${nextNumber}`;
					while (existing.has(accessor)) {
						nextNumber += 1;
						accessor = `col_${nextNumber}`;
					}

					mutateTableDoc(doc, ({ colOrder, colsMap, rowOrder, rowsMap }) => {
						const columnMap = new Y.Map<string | number>();
						columnMap.set("accessor", accessor);
						columnMap.set("label", mutation.label);
						columnMap.set("width", 200);
						colsMap.set(accessor, columnMap);
						colOrder.insert(colOrder.length, [accessor]);

						for (const rowId of rowOrder) {
							const rowMap = rowsMap.get(rowId);
							if (rowMap) rowMap.set(accessor, "");
						}
					});

					return {
						ok: true as const,
						message: `Added column "${mutation.label}".`,
					};
				}

				if (mutation.type === "table.addRow") {
					const tableColumns = columns();
					const rowId = uid();

					const valueFor = (accessor: string, label: string): string => {
						const keys = Object.keys(mutation.values);
						const key = keys.find(
							(candidate) =>
								candidate === accessor ||
								candidate.toLowerCase() === accessor.toLowerCase() ||
								(label !== "" &&
									candidate.toLowerCase() === label.toLowerCase()),
						);
						return key ? (mutation.values[key] ?? "") : "";
					};

					mutateTableDoc(doc, ({ rowOrder, rowsMap, colOrder }) => {
						const rowMap = new Y.Map<CellValue>();
						for (let index = 0; index < colOrder.length; index++) {
							const accessor = colOrder.get(index);
							const column = tableColumns.find(
								(entry) => String(entry.accessor) === accessor,
							);
							rowMap.set(
								accessor,
								column ? valueFor(accessor, column.label ?? "") : "",
							);
						}
						rowsMap.set(rowId, rowMap);
						rowOrder.insert(rowOrder.length, [rowId]);
					});

					return { ok: true as const, message: "Added a row to the table." };
				}

				if (mutation.type === "table.updateRow") {
					const row = rows().find((entry) => entry.id === mutation.rowId);
					if (!row) {
						return {
							ok: false as const,
							error: `No row with id "${mutation.rowId}". Read the table to get row ids.`,
						};
					}

					const updates: Array<[string, string]> = [];
					for (const [key, value] of Object.entries(mutation.values)) {
						const column = findTableColumn(key);
						if (!column) return columnNotFound(key);
						updates.push([String(column.accessor), value]);
					}

					mutateTableDoc(doc, ({ rowsMap }) => {
						const rowMap = rowsMap.get(mutation.rowId);
						if (!rowMap) return;
						for (const [accessor, value] of updates) {
							rowMap.set(accessor, value);
						}
					});

					return {
						ok: true as const,
						message: `Updated ${updates.length} ${
							updates.length === 1 ? "cell" : "cells"
						} in row ${mutation.rowId}.`,
					};
				}

				if (mutation.type === "table.deleteRows") {
					const existing = new Set(rows().map((row) => row.id));
					const rowIds = mutation.rowIds.filter((rowId) => existing.has(rowId));
					if (rowIds.length === 0) {
						return {
							ok: false as const,
							error:
								"None of those row ids are in this table. Read the table to get row ids.",
						};
					}

					actions.deleteRows(rowIds);

					return {
						ok: true as const,
						message: `Deleted ${rowIds.length} ${
							rowIds.length === 1 ? "row" : "rows"
						}.`,
					};
				}

				if (mutation.type === "table.clearRows") {
					const rowIds = rows().map((row) => row.id);
					if (rowIds.length === 0) {
						return {
							ok: true as const,
							message: "The table already has no rows.",
						};
					}

					mutateTableDoc(doc, ({ rowOrder, rowsMap }) => {
						rowOrder.delete(0, rowOrder.length);
						for (const rowId of rowIds) rowsMap.delete(rowId);
					});
					setSelectedRows(new Set<string>());
					tableApi?.clearRowSelection();

					return {
						ok: true as const,
						message: `Deleted ${rowIds.length} ${
							rowIds.length === 1 ? "row" : "rows"
						} from the table.`,
					};
				}

				if (mutation.type === "table.renameColumn") {
					const column = findTableColumn(mutation.column);
					if (!column) return columnNotFound(mutation.column);

					const accessor = String(column.accessor);
					mutateTableDoc(doc, ({ colsMap }) => {
						const columnMap = colsMap.get(accessor);
						if (columnMap) columnMap.set("label", mutation.newLabel);
					});

					return {
						ok: true as const,
						message: `Renamed column "${column.label || accessor}" to "${mutation.newLabel}".`,
					};
				}

				if (mutation.type === "table.deleteColumn") {
					const column = findTableColumn(mutation.column);
					if (!column) return columnNotFound(mutation.column);

					actions.deleteColumnDef(column);

					return {
						ok: true as const,
						message: `Deleted column "${column.label || column.accessor}".`,
					};
				}

				if (mutation.type === "table.moveColumn") {
					const column = findTableColumn(mutation.column);
					if (!column) return columnNotFound(mutation.column);

					const accessor = String(column.accessor);
					mutateTableDoc(doc, ({ colOrder }) => {
						const currentIndex = colOrder.toArray().indexOf(accessor);
						if (currentIndex === -1) return;
						colOrder.delete(currentIndex, 1);
						const newIndex = Math.max(
							0,
							Math.min(mutation.position, colOrder.length),
						);
						colOrder.insert(newIndex, [accessor]);
					});

					return {
						ok: true as const,
						message: `Moved column "${column.label || accessor}" to position ${mutation.position}.`,
					};
				}

				return { ok: false as const, error: "Unsupported table action." };
			},
		});

		onCleanup(unregister);
	});

	const buildColumns = (saved: SerializedColumn[]): SolidColumnDef<GridRow>[] =>
		saved.map((col) => makeColumnDef(col.accessor, col.label, col.width));

	const finalColumns = createMemo(() => {
		const addColumnDef: SolidColumnDef<GridRow> = {
			accessor: ADD_COL_ACCESSOR,
			label: "",
			width: 140,
			sortable: false,
			editable: false,
			disableReorder: true,
			headerRenderer: () => (
				<wa-button
					type="button"
					size="s"
					variant="neutral"
					appearance="plain"
					onClick={addColumn}
					style={{ width: "100%" }}
				>
					<wa-icon slot="start" name="plus"></wa-icon>
					Add column
				</wa-button>
			),
			cellRenderer: () => null,
		};

		return [...columns(), addColumnDef];
	});

	createEffect(() => {
		const ydoc = yjs.doc();
		if (!ydoc || !yjs.loaded()) return;

		const syncLocal = () => {
			const parsed = parseTableDoc(ydoc);
			setColumns(buildColumns(parsed.columns));
			setRows(parsed.rows);
		};

		const updateHandler = (_update: Uint8Array, origin: YjsUpdateOrigin) => {
			syncLocal();
			if (origin !== "supabase-load" && origin !== "supabase-broadcast") {
				push();
			}
		};
		ydoc.on("update", updateHandler);

		if (yjs.isNew()) {
			const parsed = parseTableContent(props.content ?? "");
			if (parsed) {
				initTableDoc(ydoc, parsed);
			} else {
				const initCols: SerializedColumn[] = [];
				INITIAL_COLUMNS(
					() => {},
					() => {},
					() => {},
				).forEach((c) => {
					initCols.push({
						accessor: c.accessor as string,
						label: c.label || "",
						width: typeof c.width === "number" ? c.width : 200,
					});
				});
				initTableDoc(ydoc, { columns: initCols, rows: INITIAL_ROWS });
			}
		}

		syncLocal();
		setIsLoading(false);

		onCleanup(() => {
			ydoc.off("update", updateHandler);
		});
	});

	return (
		<div ref={containerRef} class={tablePage}>
			<TableToolbar
				selectedRowsSize={selectedRows().size}
				setBulkDeleteOpen={() =>
					setPendingAction({
						label: "Delete rows",
						message: `Delete ${selectedRows().size} selected ${selectedRows().size === 1 ? "row" : "rows"}? This cannot be undone.`,
						onConfirm: () => actions.deleteRows(selectedRows()),
					})
				}
				triggerImport={() => fileInputRef?.click()}
				exportCsv={exportCsv}
			/>

			<SimpleTable
				ref={(api) => (tableApi = api)}
				columns={finalColumns()}
				rows={rows()}
				isLoading={isLoading()}
				rowsPerPage={8}
				customTheme={{
					rowHeight: 38,
					headerHeight: 45,
				}}
				rowButtons={[
					({ row }) => (
						<RowActions
							row={row}
							addRow={actions.addRow}
							setRowToDelete={(row) =>
								setPendingAction({
									label: "Delete row",
									message: "Delete this row? This cannot be undone.",
									onConfirm: () => actions.deleteRows([row.id]),
								})
							}
						/>
					),
				]}
				columnReordering
				onColumnOrderChange={(newCols) => {
					const doc = yjs.doc();
					if (!doc) return;

					mutateTableDoc(doc, ({ colOrder }) => {
						colOrder.delete(0, colOrder.length);
						colOrder.insert(
							0,
							newCols.map((c) => c.accessor as string),
						);
					});
				}}
				columnResizing
				onColumnWidthChange={(headers) => {
					const doc = yjs.doc();
					if (!doc) return;
					mutateTableDoc(doc, ({ colsMap }) => {
						for (const h of headers) {
							const cMap = colsMap.get(h.accessor as string);
							if (cMap) cMap.set("width", Number(h.width) || 200);
						}
					});
				}}
				enableRowSelection
				getRowId={({ row }) => String(row.id)}
				onCellEdit={actions.handleCellEdit}
				onRowSelectionChange={(props: RowSelectionChangeProps<GridRow>) => {
					const extractedIds = new Set<string>();
					if (props?.selectedRows) {
						const values =
							props.selectedRows instanceof Set ||
							Array.isArray(props.selectedRows)
								? Array.from(props.selectedRows)
								: [props.selectedRows];
						values.forEach((item: string) => {
							const cleanId = item.replace(/^\d+-/, "");
							extractedIds.add(cleanId);
						});
					}
					setSelectedRows(extractedIds);
				}}
				theme={theme()}
				icons={TABLE_ICONS}
				scrollParent={() => document.querySelector("main")}
			/>

			<wa-button
				type="button"
				variant="neutral"
				appearance="plain"
				size="s"
				onClick={(e: MouseEvent) => actions.addRow(undefined, e)}
				style={{
					width: "fit-content",
					"margin-top": "8px",
					background: "var(--wa-color-surface-default)",
				}}
			>
				<wa-icon slot="start" name="plus"></wa-icon>
				Add row
			</wa-button>

			<input
				ref={fileInputRef}
				type="file"
				accept=".csv,text/csv"
				style={{ display: "none" }}
				onChange={(e) => {
					const input = e.currentTarget;
					const file = input.files?.[0];
					if (file) {
						const reader = new FileReader();
						reader.onload = () => {
							const text =
								typeof reader.result === "string" ? reader.result : "";
							if (text.trim()) csv.importCsv(text);
							input.value = "";
						};
						reader.readAsText(file);
					}
				}}
			/>

			<Show when={pendingAction()}>
				{(action) => (
					<ConfirmDialog
						label={action().label}
						message={action().message}
						onConfirm={() => {
							action().onConfirm();
							setPendingAction(null);
						}}
						onClose={() => setPendingAction(null)}
					/>
				)}
			</Show>
		</div>
	);
};

export default TablePage;
