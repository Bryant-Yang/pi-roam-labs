import assert from "node:assert/strict";
import { it } from "node:test";
import { clues, initial, type Preview, preview, recovered, source } from "../studios/memory-model.ts";

const row = (state: Preview) => clues.map((clue) => source(state, clue));

it("distinguishes an omitted detail, a search snippet and a checked original after handoff", () => {
	assert.deepEqual(row(initial), ["original", "original", "original"]);
	const handoff = preview(initial, { mode: "handoff" });
	assert.deepEqual(row(handoff), ["note", "missing", "missing"]);
	assert.equal(preview(handoff, "read"), handoff);
	const note = preview(preview(handoff, { search: "hall" }), "read");
	assert.equal(recovered(note), false, "checking an already known detail is not recovery");
	const hit = preview(note, { search: "seat" });
	assert.deepEqual(row(hit), ["quote", "snippet", "missing"]);
	assert.equal(recovered(hit), false);
	const checked = preview(hit, "read");
	assert.equal(recovered(checked), true);
	assert.deepEqual(row(checked), ["quote", "quote", "missing"]);
	const replay = preview(checked, { keep: "seat" });
	assert.deepEqual(row(replay), ["missing", "note", "missing"]);
	assert.equal(recovered(replay), false);
	assert.equal(preview(replay, "reset"), initial);
});

it("default search skips the recent message after compaction, not after handoff", () => {
	const compact = preview(initial, { mode: "compact" });
	assert.deepEqual(row(compact), ["summary", "missing", "original"]);
	const miss = preview(compact, { search: "time" });
	assert.deepEqual(miss.snippets, []);
	assert.equal(preview(miss, "read"), miss);
	assert.equal(recovered(preview(preview(miss, { search: "seat" }), "read")), true);
	const handoff = preview(miss, { mode: "handoff" });
	assert.equal(recovered(preview(preview(handoff, { search: "time" }), "read")), true);
});
