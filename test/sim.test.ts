import assert from "node:assert/strict";
import { it } from "node:test";
import { demos, options, type Phase, rows } from "../simulations.ts";

const [cache, relay, upload] = demos;
function follow(demo: (typeof demos)[number], ...actions: (keyof Phase["moves"])[]) {
	let phase = demo.phases[0];
	for (const action of actions) {
		const to = phase.moves[action];
		assert.ok(to !== undefined, `${demo.name.en}: missing move ${action}`);
		phase = demo.phases[to];
	}
	return phase;
}
function answer(phase: Phase) {
	const q = phase.prediction;
	assert.ok(q);
	return q.options[q.correct].en;
}
const board = (phase: Phase) => Object.fromEntries(phase.rows);

it("offers real branches, multiple endings and localized predictions before advancing", () => {
	for (const demo of demos) {
		assert.ok(demo.phases.filter((p) => p.terminal).length >= 2);
		assert.ok(demo.phases.some((p) => Object.keys(p.moves).length > 1));
		assert.ok(demo.phases.some((p) => p.prediction));
		for (const phase of demo.phases) {
			const q = phase.prediction;
			if (q) {
				assert.ok(!phase.terminal && Object.keys(phase.moves).length > 0);
				assert.ok(
					q.options.length >= 2 && Number.isInteger(q.correct) && q.correct >= 0 && q.correct < q.options.length,
				);
			}
			for (const locale of ["en", "zh", "ja"] as const) {
				const view = rows(phase, locale);
				assert.equal(view.length, phase.rows.length);
				assert.equal(new Set(view.map(([label]) => label)).size, view.length);
				assert.ok(view.every(([k, v]) => k.trim() && v.trim()));
				if (locale !== "en" && demo !== cache) assert.notDeepEqual(view, phase.rows);
				const actions = options(phase, locale).map((a) => a.text);
				assert.equal(new Set(actions).size, actions.length);
				if (q) {
					assert.ok(q.ask[locale].trim() && q.why[locale].trim());
					const answers = q.options.map((o) => o[locale].trim());
					assert.ok(answers.every(Boolean));
					assert.equal(new Set(answers).size, answers.length);
				}
			}
		}
	}
});

it("compares each track to its earlier request, with separate system and tool compatibility", () => {
	const original = "S1234567";
	for (const phase of cache.phases) {
		assert.deepEqual(
			phase.rows.map(([key]) => key),
			["A", "B"],
		);
		if (!phase.terminal) continue;
		assert.equal(phase.hits?.length, 2);
		for (const [i, [, tape]] of phase.rows.entries()) {
			const mismatch = [...original].findIndex((tile, index) => tape[index] !== tile);
			assert.equal(phase.hits?.[i], mismatch < 0 ? original.length : mismatch);
		}
	}
	assert.equal(answer(follow(cache, "history", "change")), "Only B");
	assert.equal(answer(follow(cache, "history", "tools")), "0 tiles");
	const appended = follow(cache, "history", "change", "positional");
	assert.deepEqual(board(appended), { A: "X1234567", B: `${original}Δ` });
	assert.deepEqual(appended.hits, [0, 8]);
	assert.match(appended.explain.en, /does not guarantee a cache hit/);
	assert.deepEqual(follow(cache, "history", "change", "collapse").hits, [0, 0]);
	assert.deepEqual(follow(cache, "history", "tools", "topLevel").hits, [0, 0]);
	assert.deepEqual(follow(cache, "history", "tools", "inline").hits, [0, 8]);
});

it("waits for both parallel tools, then generates an answer before going idle", () => {
	const busy = {
		"Generation 1": "waiting",
		"Wait policy": "allSettled",
		"A · count": "running",
		"B · save": "running",
	};
	assert.deepEqual(board(follow(relay, "start")), busy);
	const waiting = follow(relay, "start", "finishB");
	assert.deepEqual(board(waiting), { ...busy, "B · save": "completed" });
	assert.equal(answer(waiting), "A new model generation");
	const reply = follow(relay, "start", "finishB", "finishA");
	assert.ok(!reply.terminal);
	assert.deepEqual(board(reply), { "A · count": "completed", "B · save": "completed", "Generation 2": "running" });
	const done = follow(relay, "start", "finishB", "finishA", "answer");
	assert.ok(done.terminal);
	assert.deepEqual(board(done), { "Generation 2": "completed", Run: "idle" });
});

it("waits through a tool error; stopping aborts live tools, not previously returned results", () => {
	const error = board(follow(relay, "start", "errorB"));
	assert.equal(error["Generation 1"], "waiting");
	assert.equal(error["A · count"], "running");
	const reply = board(follow(relay, "start", "errorB", "finishA"));
	assert.equal(reply["B · save"], "error result");
	assert.equal(reply["Generation 2"], "running");
	for (const [phase, b] of [
		[follow(relay, "start", "abort"), "aborted"],
		[follow(relay, "start", "finishB", "abort"), "completed"],
		[follow(relay, "start", "errorB", "abort"), "error result"],
	] as const) {
		assert.ok(phase.terminal);
		assert.deepEqual(board(phase), { "A · count": "aborted", "B · save": b, "Generation 1": "aborted", Run: "idle" });
	}
});

it("keeps v1 through an interrupted Files upload, unlike the direct overwrite", () => {
	assert.equal(board(follow(upload, "staged"))["Temp file"], "v2 · 60%");
	assert.equal(board(follow(upload, "direct")).Destination, "v2 · 60%");
	assert.equal(answer(follow(upload, "staged", "cut")), "Definitely v1");
	assert.deepEqual(board(follow(upload, "staged", "cut", "check")), { rename: "Not reached", Destination: "v1" });
	assert.equal(answer(follow(upload, "direct", "cut")), "v2 · first 60%");
	assert.equal(board(follow(upload, "direct", "cut", "check")).Destination, "v2 · first 60%");
	assert.equal(board(follow(upload, "direct", "sendRest")).Destination, "v2");
});

it("does not reveal a successful rename to a disconnected client until verification", () => {
	const early = follow(upload, "staged", "cut");
	const late = follow(upload, "staged", "sendRest", "loseReceipt");
	assert.deepEqual(board(early), { Connection: "Connection lost", Sent: "60%", Receipt: "None" });
	assert.deepEqual(board(late), { ...board(early), Sent: "100%" });
	assert.deepEqual(early.prediction?.options, late.prediction?.options);
	assert.equal(answer(late), "Unknown until checked");
	const checked = follow(upload, "staged", "sendRest", "loseReceipt", "check");
	assert.deepEqual(board(checked), { rename: "completed", Receipt: "None", Destination: "v2" });
	const confirmed = follow(upload, "staged", "sendRest", "confirm");
	assert.deepEqual(board(confirmed), { Sent: "100%", Destination: "v2", Receipt: "HTTP 200" });
});
