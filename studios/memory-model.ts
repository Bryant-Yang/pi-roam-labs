// Three user messages from one fictional conversation, oldest first.
// pi.context · pi:harness (Reading history in Code Mode); pi-durable's CompactionTask.
export const clues = ["hall", "seat", "time"] as const;
export type Clue = (typeof clues)[number];
export type Mode = "before" | "handoff" | "compact";
export type Preview = {
	mode: Mode;
	keep: Clue;
	query?: Clue;
	snippets: readonly Clue[];
	quotes: readonly Clue[];
};
export const initial: Preview = { mode: "before", keep: "hall", snippets: [], quotes: [] };
export type Move = { mode: Mode } | { keep: Clue } | { search: Clue } | "read" | "reset";

// This example summary mentions the hall. The recent time message survives verbatim.
export function source(state: Preview, clue: Clue) {
	if (state.quotes.includes(clue)) return "quote";
	if (state.mode === "before" || (state.mode === "compact" && clue === "time")) return "original";
	if (state.mode === "handoff" && state.keep === clue) return "note";
	if (state.mode === "compact" && clue === "hall") return "summary";
	return state.snippets.includes(clue) ? "snippet" : "missing";
}

export function recovered(state: Preview) {
	const start = { ...state, quotes: [], snippets: [] };
	return state.quotes.some((clue) => source(start, clue) === "missing");
}

export function preview(state: Preview, move: Move): Preview {
	if (move === "reset") return initial;
	if (move === "read") {
		const id = state.query;
		if (!id || !state.snippets.includes(id) || state.quotes.includes(id)) return state;
		return { ...state, quotes: [...state.quotes, id] };
	}
	// Changing a condition always replays the original conversation, never chains resets.
	if ("mode" in move) return move.mode === state.mode ? state : { ...initial, mode: move.mode, keep: state.keep };
	if ("keep" in move) return move.keep === state.keep ? state : { ...initial, mode: "handoff", keep: move.keep };
	const query = move.search;
	// Default search stops before the first kept entry. A miss does not imply deletion.
	const hit = !(state.mode === "compact" && query === "time");
	const snippets = hit && !state.snippets.includes(query) ? [...state.snippets, query] : state.snippets;
	return { ...state, query, snippets };
}
