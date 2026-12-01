import type { VaultApi } from "#/features/crypto/VaultProvider";
import { cardAad, columnAad } from "#/features/crypto/vault";
import type { Card, Column } from "#/features/kanban/types";
import { supabase } from "#/utils/supabase";

interface DecryptedCard {
	columnId: string;
	card: Card;
}

export async function loadBoardColumns(
	vault: VaultApi,
	workspaceId: string,
	pageId: string,
): Promise<Column[]> {
	if (!workspaceId || !pageId) return [];

	const [
		{ data: columnRows, error: columnsError },
		{ data: cardRows, error: cardsError },
	] = await Promise.all([
		supabase
			.from("columns")
			.select("*")
			.eq("page_id", pageId)
			.order("position", { ascending: true }),
		supabase
			.from("cards")
			.select("*")
			.eq("page_id", pageId)
			.order("position", { ascending: true }),
	]);

	if (columnsError) throw columnsError;
	if (cardsError) throw cardsError;

	// Card rows never carry tags, so load the join rows.
	const cardIds = (cardRows ?? []).map((row) => row.id);
	const tagIdsByCard = new Map<string, string[]>();
	if (cardIds.length > 0) {
		const { data: cardTagRows, error: cardTagsError } = await supabase
			.from("card_tags")
			.select("card_id, tag_id")
			.in("card_id", cardIds);
		if (cardTagsError) throw cardTagsError;

		for (const row of cardTagRows ?? []) {
			const existing = tagIdsByCard.get(row.card_id) ?? [];
			existing.push(row.tag_id);
			tagIdsByCard.set(row.card_id, existing);
		}
	}

	const decryptedCards = await Promise.all(
		(cardRows ?? []).map(async (row): Promise<DecryptedCard | null> => {
			try {
				const opened = await vault.openTextSafe(
					workspaceId,
					row.ciphertext,
					cardAad(row.id),
					`card:${row.id}`,
				);
				const meta = JSON.parse(opened) as {
					title?: unknown;
					description?: unknown;
				};
				if (
					typeof meta.title !== "string" ||
					typeof meta.description !== "string"
				) {
					return null;
				}
				return {
					columnId: row.column_id,
					card: {
						id: row.id,
						title: meta.title,
						description: meta.description,
						dueDate: row.due_date ?? null,
						assigneeIds: row.assignee_ids ?? [],
						tagIds: tagIdsByCard.get(row.id) ?? [],
						position: row.position ?? 0,
					},
				};
			} catch {
				return null;
			}
		}),
	);

	const cardsByColumn = new Map<string, Card[]>();
	for (const entry of decryptedCards) {
		if (!entry) continue;
		const existing = cardsByColumn.get(entry.columnId) ?? [];
		existing.push(entry.card);
		cardsByColumn.set(entry.columnId, existing);
	}

	const columns = await Promise.all(
		(columnRows ?? []).map(async (row): Promise<Column | null> => {
			try {
				const opened = await vault.openTextSafe(
					workspaceId,
					row.ciphertext,
					columnAad(row.id),
					`column:${row.id}`,
				);
				const meta = JSON.parse(opened) as { title?: unknown };
				if (typeof meta.title !== "string") return null;

				const cards = (cardsByColumn.get(row.id) ?? []).sort(
					(a, b) => (a.position ?? 0) - (b.position ?? 0),
				);

				return {
					id: row.id,
					title: meta.title,
					color: row.color ?? "",
					cards,
					position: row.position ?? 0,
				};
			} catch {
				return null;
			}
		}),
	);

	return columns.filter((column): column is Column => column !== null);
}
