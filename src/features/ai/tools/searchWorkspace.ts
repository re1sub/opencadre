import type { PageKind } from "#/features/workspace/types";

export type WorkspaceSearchSource = "text" | "card" | "column" | "cell";

export interface WorkspaceSearchDocument {
	pageId: string;
	pageTitle: string;
	pageKind: PageKind;
	source: WorkspaceSearchSource;
	sourceLabel?: string;
	text: string;
}

export interface WorkspaceSearchHit {
	pageId: string;
	pageTitle: string;
	pageKind: PageKind;
	source: WorkspaceSearchSource;
	sourceLabel?: string;
	snippet: string;
	score: number;
}

const MIN_TERM_LENGTH = 3;
const SNIPPET_RADIUS = 80;

export const searchTerms = (text: string): string[] =>
	Array.from(new Set(text.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) ?? []));

const countOccurrences = (haystack: string, needle: string): number => {
	let count = 0;
	let index = haystack.indexOf(needle);
	while (index !== -1) {
		count += 1;
		index = haystack.indexOf(needle, index + needle.length);
	}
	return count;
};

export const buildSnippet = (text: string, terms: string[]): string => {
	const lower = text.toLowerCase();
	let matchIndex = -1;
	for (const term of terms) {
		const found = lower.indexOf(term);
		if (found !== -1 && (matchIndex === -1 || found < matchIndex)) {
			matchIndex = found;
		}
	}

	const anchor = matchIndex === -1 ? 0 : matchIndex;
	const start = Math.max(0, anchor - SNIPPET_RADIUS);
	const end = Math.min(text.length, start + SNIPPET_RADIUS * 2);
	const snippet = text.slice(start, end).replace(/\s+/g, " ").trim();
	if (!snippet) return "";

	return `${start > 0 ? "…" : ""}${snippet}${end < text.length ? "…" : ""}`;
};

export interface SearchWorkspaceOptions {
	limit?: number;
	pageKind?: PageKind;
}

export const searchWorkspace = (
	documents: WorkspaceSearchDocument[],
	query: string,
	options: SearchWorkspaceOptions = {},
): WorkspaceSearchHit[] => {
	const terms = searchTerms(query);
	if (terms.length === 0) return [];

	const limit = options.limit ?? 20;
	const hits: WorkspaceSearchHit[] = [];

	for (const document of documents) {
		if (options.pageKind && document.pageKind !== options.pageKind) continue;

		const lowerText = document.text.toLowerCase();
		const lowerTitle = document.pageTitle.toLowerCase();
		let score = 0;

		for (const term of terms) {
			const occurrences = countOccurrences(lowerText, term);
			if (occurrences > 0) score += 1 + Math.min(occurrences - 1, 4) * 0.25;
			if (lowerTitle.includes(term)) score += 1.5;
			if (document.sourceLabel?.toLowerCase().includes(term)) score += 0.5;
		}

		if (score === 0) continue;

		hits.push({
			pageId: document.pageId,
			pageTitle: document.pageTitle,
			pageKind: document.pageKind,
			source: document.source,
			...(document.sourceLabel ? { sourceLabel: document.sourceLabel } : {}),
			snippet: buildSnippet(document.text, terms),
			score,
		});
	}

	return hits
		.sort(
			(a, b) =>
				b.score - a.score ||
				a.pageTitle.localeCompare(b.pageTitle) ||
				a.source.localeCompare(b.source),
		)
		.slice(0, limit);
};

export const MIN_SEARCH_TERM_LENGTH = MIN_TERM_LENGTH;
