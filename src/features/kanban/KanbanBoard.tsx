import { DragDropProvider } from "@dnd-kit/solid";
import { useSearchParams } from "@solidjs/router";
import { createEffect, For, onCleanup, Show } from "solid-js";
import * as Y from "yjs";
import { registerPageToolController } from "#/features/ai/pageToolBridge";
import { useWorkspaceTagsAdapter } from "#/features/tags/hooks/useWorkspaceTagsAdapter";
import ConfirmDialog from "#/features/ui/ConfirmDialog";
import { useWorkspaceMembersAdapter } from "#/features/workspace/hooks/useWorkspaceMembersAdapter";
import { uid } from "#/utils/misc";
import BoardColumn from "./components/BoardColumn";
import * as styles from "./components/board.css";
import CardDialog from "./components/CardDialog";
import ColumnDialog from "./components/ColumnDialog";
import { mutateKanbanDoc } from "./hooks/kanbanYjs";
import { useKanbanBoardAdapter } from "./hooks/useKanbanBoardAdapter";
import { useKanbanCommentCounts } from "./hooks/useKanbanCommentCounts";

import type { Card } from "./types";

interface KanbanBoardProps {
	pageId?: string;
	workspaceId?: string;
	content?: string;
	onChangeContent?: (content: string) => void;
}

const KanbanBoard = (props: KanbanBoardProps) => {
	const [searchParams, setSearchParams] = useSearchParams<{ c?: string }>();
	const clearCardParam = () =>
		setSearchParams({ c: undefined }, { replace: true });

	const board = useKanbanBoardAdapter({
		pageId: props.pageId ?? "",
		workspaceId: props.workspaceId,
	});
	const { tags } = useWorkspaceTagsAdapter(() => props.workspaceId ?? "");
	const { members, myRole } = useWorkspaceMembersAdapter(
		() => props.workspaceId ?? "",
	);
	const commentCounts = useKanbanCommentCounts(() =>
		board.columns().flatMap((col) => col.cards.map((c) => c.id)),
	);

	createEffect(() => {
		const pageId = props.pageId;
		const doc = board.doc();
		if (!pageId || !doc) return;

		const findColumn = (reference: string) =>
			board
				.columns()
				.find(
					(column) =>
						column.id === reference ||
						column.title.toLowerCase() === reference.toLowerCase(),
				);

		const findCard = (cardId: string) => {
			for (const column of board.columns()) {
				const card = column.cards.find((entry) => entry.id === cardId);
				if (card) return { column, card };
			}
			return undefined;
		};

		const resolveTag = (reference: string) =>
			tags().find(
				(tag) =>
					tag.id === reference ||
					tag.name.toLowerCase() === reference.toLowerCase(),
			);

		const resolveMember = (reference: string) =>
			members().find(
				(member) =>
					member.role !== "guest" &&
					(member.id === reference ||
						member.name.toLowerCase() === reference.toLowerCase() ||
						member.email.toLowerCase() === reference.toLowerCase()),
			);

		const unregister = registerPageToolController({
			pageId,
			kind: "kanban",
			mutate: (mutation) => {
				if (mutation.type === "kanban.createCard") {
					const target = findColumn(mutation.column);
					if (!target) {
						const available = board
							.columns()
							.map((column) => column.title)
							.join(", ");
						return {
							ok: false as const,
							error: `No column named "${mutation.column}". Columns: ${available || "none"}.`,
						};
					}

					const cardId = uid();
					mutateKanbanDoc(doc, ({ cardsMap, columnCardsMap }) => {
						const cardMap = new Y.Map<string | string[] | null>();
						cardMap.set("id", cardId);
						cardMap.set("title", mutation.title);
						cardMap.set("description", mutation.description);
						cardMap.set("dueDate", null);
						cardMap.set("assigneeIds", []);
						cardMap.set("tagIds", []);
						cardsMap.set(cardId, cardMap);

						const cardIds = columnCardsMap.get(target.id);
						if (cardIds) cardIds.insert(cardIds.length, [cardId]);
					});

					return {
						ok: true as const,
						message: `Created "${mutation.title}" in ${target.title}.`,
					};
				}

				if (mutation.type === "kanban.updateCard") {
					const found = findCard(mutation.cardId);
					if (!found) {
						return {
							ok: false as const,
							error: `No card with id "${mutation.cardId}" on this board.`,
						};
					}

					mutateKanbanDoc(doc, ({ cardsMap }) => {
						const cardMap = cardsMap.get(mutation.cardId);
						if (!cardMap) return;
						if (mutation.title !== undefined) {
							cardMap.set("title", mutation.title);
						}
						if (mutation.description !== undefined) {
							cardMap.set("description", mutation.description);
						}
						if (mutation.dueDate !== undefined) {
							cardMap.set("dueDate", mutation.dueDate);
						}
					});

					return {
						ok: true as const,
						message: `Updated card "${mutation.title ?? found.card.title}".`,
					};
				}

				if (mutation.type === "kanban.deleteCard") {
					const found = findCard(mutation.cardId);
					if (!found) {
						return {
							ok: false as const,
							error: `No card with id "${mutation.cardId}" on this board.`,
						};
					}

					mutateKanbanDoc(doc, ({ cardsMap, columnCardsMap }) => {
						cardsMap.delete(mutation.cardId);
						const cardIds = columnCardsMap.get(found.column.id);
						if (!cardIds) return;
						const index = cardIds.toArray().indexOf(mutation.cardId);
						if (index !== -1) cardIds.delete(index, 1);
					});

					return {
						ok: true as const,
						message: `Deleted card "${found.card.title}".`,
					};
				}

				if (mutation.type === "kanban.setCardTags") {
					const found = findCard(mutation.cardId);
					if (!found) {
						return {
							ok: false as const,
							error: `No card with id "${mutation.cardId}" on this board.`,
						};
					}

					const tagIds: string[] = [];
					const missing: string[] = [];
					for (const reference of mutation.tags) {
						const tag = resolveTag(reference);
						if (tag) tagIds.push(tag.id);
						else missing.push(reference);
					}
					if (missing.length > 0) {
						const available = tags()
							.map((tag) => tag.name)
							.join(", ");
						return {
							ok: false as const,
							error: `Unknown tag(s): ${missing.join(", ")}. Available tags: ${
								available || "none"
							}.`,
						};
					}

					mutateKanbanDoc(doc, ({ cardsMap }) => {
						cardsMap.get(mutation.cardId)?.set("tagIds", tagIds);
					});

					return {
						ok: true as const,
						message: `Set ${tagIds.length} ${
							tagIds.length === 1 ? "tag" : "tags"
						} on "${found.card.title}".`,
					};
				}

				if (mutation.type === "kanban.setCardAssignees") {
					const found = findCard(mutation.cardId);
					if (!found) {
						return {
							ok: false as const,
							error: `No card with id "${mutation.cardId}" on this board.`,
						};
					}

					const assigneeIds: string[] = [];
					const missing: string[] = [];
					for (const reference of mutation.assignees) {
						const member = resolveMember(reference);
						if (member) assigneeIds.push(member.id);
						else missing.push(reference);
					}
					if (missing.length > 0) {
						const available = members()
							.filter((member) => member.role !== "guest")
							.map((member) => member.name)
							.join(", ");
						return {
							ok: false as const,
							error: `Unknown member(s): ${missing.join(", ")}. Assignable members: ${
								available || "none"
							}.`,
						};
					}

					mutateKanbanDoc(doc, ({ cardsMap }) => {
						cardsMap.get(mutation.cardId)?.set("assigneeIds", assigneeIds);
					});

					return {
						ok: true as const,
						message: `Assigned ${assigneeIds.length} ${
							assigneeIds.length === 1 ? "member" : "members"
						} to "${found.card.title}".`,
					};
				}

				if (mutation.type === "kanban.createColumn") {
					const colId = uid();
					mutateKanbanDoc(
						doc,
						({ columnOrder, columnsMap, columnCardsMap }) => {
							const cMap = new Y.Map<string>();
							cMap.set("id", colId);
							cMap.set("title", mutation.title);
							cMap.set("color", mutation.color ?? "");
							columnsMap.set(colId, cMap);
							columnCardsMap.set(colId, new Y.Array<string>());
							columnOrder.insert(columnOrder.length, [colId]);
						},
					);
					return {
						ok: true as const,
						message: `Created column "${mutation.title}".`,
					};
				}

				if (mutation.type === "kanban.renameColumn") {
					const target = findColumn(mutation.column);
					if (!target) {
						const available = board
							.columns()
							.map((column) => column.title)
							.join(", ");
						return {
							ok: false as const,
							error: `No column named "${mutation.column}". Columns: ${available || "none"}.`,
						};
					}

					mutateKanbanDoc(doc, ({ columnsMap }) => {
						const columnMap = columnsMap.get(target.id);
						if (!columnMap) return;
						if (mutation.newTitle !== undefined) {
							columnMap.set("title", mutation.newTitle);
						}
						if (mutation.color !== undefined) {
							columnMap.set("color", mutation.color);
						}
					});

					return {
						ok: true as const,
						message: `Updated column "${target.title}".`,
					};
				}

				if (mutation.type === "kanban.deleteColumn") {
					const target = findColumn(mutation.column);
					if (!target) {
						const available = board
							.columns()
							.map((column) => column.title)
							.join(", ");
						return {
							ok: false as const,
							error: `No column named "${mutation.column}". Columns: ${available || "none"}.`,
						};
					}

					mutateKanbanDoc(
						doc,
						({ columnOrder, columnsMap, columnCardsMap, cardsMap }) => {
							const index = columnOrder.toArray().indexOf(target.id);
							if (index !== -1) columnOrder.delete(index, 1);
							for (const card of target.cards) cardsMap.delete(card.id);
							columnCardsMap.delete(target.id);
							columnsMap.delete(target.id);
						},
					);

					return {
						ok: true as const,
						message: `Deleted column "${target.title}" and its ${target.cards.length} card${
							target.cards.length === 1 ? "" : "s"
						}.`,
					};
				}

				if (mutation.type === "kanban.moveColumn") {
					const target = findColumn(mutation.column);
					if (!target) {
						const available = board
							.columns()
							.map((column) => column.title)
							.join(", ");
						return {
							ok: false as const,
							error: `No column named "${mutation.column}". Columns: ${available || "none"}.`,
						};
					}

					mutateKanbanDoc(doc, ({ columnOrder }) => {
						const cols = columnOrder.toArray();
						const currentIndex = cols.indexOf(target.id);
						if (currentIndex === -1) return;
						columnOrder.delete(currentIndex, 1);
						const newIndex = Math.max(
							0,
							Math.min(mutation.position, columnOrder.length),
						);
						columnOrder.insert(newIndex, [target.id]);
					});

					return {
						ok: true as const,
						message: `Moved column "${target.title}" to position ${mutation.position}.`,
					};
				}

				if (mutation.type === "kanban.moveCard") {
					const target = findColumn(mutation.column);
					if (!target) {
						const available = board
							.columns()
							.map((column) => column.title)
							.join(", ");
						return {
							ok: false as const,
							error: `No column named "${mutation.column}". Columns: ${available || "none"}.`,
						};
					}

					const source = board
						.columns()
						.find((column) =>
							column.cards.some((card) => card.id === mutation.cardId),
						);
					if (!source) {
						return {
							ok: false as const,
							error: `No card with id "${mutation.cardId}" on this board.`,
						};
					}

					if (source.id === target.id) {
						return {
							ok: true as const,
							message: `That card is already in ${target.title}.`,
						};
					}

					mutateKanbanDoc(doc, ({ columnCardsMap }) => {
						const sourceCards = columnCardsMap.get(source.id);
						const targetCards = columnCardsMap.get(target.id);
						if (!sourceCards || !targetCards) return;

						for (let index = 0; index < sourceCards.length; index++) {
							if (sourceCards.get(index) === mutation.cardId) {
								sourceCards.delete(index, 1);
								break;
							}
						}
						targetCards.insert(targetCards.length, [mutation.cardId]);
					});

					const moved = source.cards.find(
						(card) => card.id === mutation.cardId,
					);
					return {
						ok: true as const,
						message: `Moved "${moved?.title ?? "card"}" to ${target.title}.`,
					};
				}

				return { ok: false as const, error: "Unsupported board action." };
			},
		});

		onCleanup(unregister);
	});

	let openedCardParam: string | undefined;

	let columnsTrackEl: HTMLDivElement | undefined;

	createEffect(() => {
		const cardId = searchParams.c;
		if (!cardId) {
			openedCardParam = undefined;
			return;
		}

		const columns = board.columns();

		let found: { columnId: string; card: Card } | undefined;

		for (const col of columns) {
			const card = col.cards.find((c) => c.id === cardId);
			if (card) {
				found = { columnId: col.id, card };
				break;
			}
		}

		if (!found) {
			clearCardParam();
			return;
		}

		if (openedCardParam === cardId) return;

		openedCardParam = cardId;
		board.openCardDialog(found.columnId, found.card);

		requestAnimationFrame(() => {
			const el = document.querySelector(`[data-card-id="${cardId}"]`);
			el?.scrollIntoView({ behavior: "smooth", block: "center" });
		});
	});

	const closeCardDialog = () => {
		openedCardParam = undefined;
		clearCardParam();
		board.setCardDialog(null);
	};

	return (
		<div class={styles.board} data-page-id={props.pageId}>
			<header class={styles.boardHeader}>
				<div>
					{/*<p class=d{styles.boardSubtitle}>
						{board
							.columns()
							.reduce((sum, column) => sum + column.cards.length, 0)}{" "}
						cards across {board.columns().length} columns
					</p>*/}
				</div>
			</header>

			<DragDropProvider onDragEnd={board.onDragEnd}>
				<div class={styles.columnsTrack} ref={columnsTrackEl}>
					<For each={board.columns()}>
						{(column, index) => (
							<BoardColumn
								column={column}
								tags={tags()}
								members={members()}
								commentCounts={commentCounts()}
								index={index}
								pageId={props.pageId}
								onAddCard={board.addCard}
								onEditColumn={(col) => board.setColumnDialog({ column: col })}
								onColumnDuplicate={board.duplicateColumn}
								onColumnDelete={(col) => {
									board.setConfirmDialog({
										kind: "column",
										columnId: col.id,
										title: col.title,
									});
								}}
							/>
						)}
					</For>

					<Show when={board.loaded()}>
						<button
							type="button"
							class={styles.addColumnButton}
							onClick={board.addColumn}
						>
							+ Add column
						</button>
					</Show>
				</div>
			</DragDropProvider>

			<Show when={board.cardDialog()}>
				{(dialog) => (
					<CardDialog
						card={dialog().card}
						workspaceId={props.workspaceId ?? ""}
						pageId={props.pageId}
						members={members()}
						myRole={myRole()}
						isNew={dialog().isNew}
						onClose={closeCardDialog}
						onSave={board.saveCard}
						onCreate={(draft) => board.createCard(draft)}
						onRequestDelete={() => {
							const target = dialog();
							closeCardDialog();
							board.setConfirmDialog({
								kind: "card",
								columnId: target.columnId,
								cardId: target.card.id,
								title: target.card.title,
							});
						}}
					/>
				)}
			</Show>

			<Show when={board.columnDialog()}>
				{(dialog) => (
					<ColumnDialog
						column={dialog().column}
						isNew={dialog().isNew}
						onClose={() => board.setColumnDialog(null)}
						onSave={board.saveColumn}
						onRequestDelete={() => {
							const target = dialog();
							board.setColumnDialog(null);
							board.setConfirmDialog({
								kind: "column",
								columnId: target.column.id,
								title: target.column.title,
							});
						}}
					/>
				)}
			</Show>

			<Show when={board.confirmDialog()}>
				{(dialog) => {
					const target = dialog();

					return target.kind === "card" ? (
						<ConfirmDialog
							label="Delete card"
							message={`Are you sure you want to delete "${target.title}"? This action cannot be undone.`}
							onConfirm={() => board.deleteCard(target.columnId, target.cardId)}
							onClose={() => board.setConfirmDialog(null)}
						/>
					) : (
						<ConfirmDialog
							label="Delete column"
							message={`Are you sure you want to delete "${target.title}" and all of its cards? This action cannot be undone.`}
							onConfirm={() => board.deleteColumn(target.columnId)}
							onClose={() => board.setConfirmDialog(null)}
						/>
					);
				}}
			</Show>
		</div>
	);
};

export default KanbanBoard;
