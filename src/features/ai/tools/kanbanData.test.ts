import { describe, expect, it, vi } from "vitest";
import type { VaultApi } from "#/features/crypto/VaultProvider";

const h = vi.hoisted(() => {
	const columnRows = [
		{
			id: "col-1",
			ciphertext: JSON.stringify({ title: "To Do" }),
			color: "",
			position: 0,
		},
	];
	const cardRows = [
		{
			id: "card-1",
			column_id: "col-1",
			ciphertext: JSON.stringify({ title: "Fix login", description: "" }),
			due_date: null,
			assignee_ids: [],
			position: 0,
		},
		{
			id: "card-2",
			column_id: "col-1",
			ciphertext: JSON.stringify({ title: "Write docs", description: "" }),
			due_date: null,
			assignee_ids: [],
			position: 1,
		},
	];

	return {
		columnRows,
		cardRows,
		cardTagRows: [
			{ card_id: "card-1", tag_id: "tag-1" },
			{ card_id: "card-1", tag_id: "tag-2" },
		],
		tagCardIds: [] as string[],
	};
});

vi.mock("#/features/crypto/vault", () => ({
	cardAad: (id: string) => `cards:${id}`,
	columnAad: (id: string) => `columns:${id}`,
}));

vi.mock("#/utils/supabase", () => {
	const makeBuilder = (table: string) => {
		const builder = {
			select: () => builder,
			eq: () => builder,
			order: async () => ({
				data: table === "columns" ? h.columnRows : h.cardRows,
				error: null,
			}),
			in: async (_column: string, values: string[]) => {
				h.tagCardIds.push(...values);
				return { data: h.cardTagRows, error: null };
			},
		};
		return builder;
	};

	return { supabase: { from: (table: string) => makeBuilder(table) } };
});

import { loadBoardColumns } from "./kanbanData";

const vault = {
	openTextSafe: async (_workspaceId: string, ciphertext: string) => ciphertext,
} as unknown as VaultApi;

describe("loadBoardColumns", () => {
	it("loads the tags attached to each card", async () => {
		const columns = await loadBoardColumns(vault, "ws", "page-1");
		const cards = columns[0].cards;

		expect(cards.map((card) => card.id)).toEqual(["card-1", "card-2"]);
		expect(cards[0].tagIds).toEqual(["tag-1", "tag-2"]);
		expect(cards[1].tagIds).toEqual([]);
		expect(h.tagCardIds).toEqual(["card-1", "card-2"]);
	});
});
