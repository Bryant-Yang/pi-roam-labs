import assert from "node:assert/strict";
import { it } from "node:test";
import { contexts, correct, draft, initial, route, type Shift } from "../studios/team-model.ts";

it("fork starts before the gate change; only an explicit task update reaches both", () => {
	const gates = (taskGate: boolean, earlier = false) =>
		contexts.map((context) => draft({ taskGate, earlier }, context));
	assert.deepEqual(gates(false), ["?", "A4"]);
	assert.deepEqual(gates(false, true), ["?", "B8"]);
	assert.deepEqual(gates(true), ["B8", "B8"]);
});

it("stopping either helper keeps its saved slip; only the running sibling gets the correction", () => {
	for (const stopped of contexts) {
		const working: Shift = { taskGate: false, earlier: false };
		const fixed = correct({ ...working, stopped });
		assert.equal(draft(fixed, stopped), draft(working, stopped));
		assert.equal(draft(fixed, stopped === "fork" ? "fresh" : "fork"), "B8");
	}
});

it("opening the inbox cannot cross networks; joining a network cannot open the inbox", () => {
	assert.equal(route(route(initial, "open"), "send").denied, "network");
	assert.equal(route(route(initial, "sameNetwork"), "send").denied, "inbox");
});

it("a grant survives a network change and refused reads/stops but pays for only one return send", () => {
	const ready = route(route(initial, "sameNetwork"), "open");
	let state = route(ready, "send");
	assert.equal(state.leg, "granted");
	state = route(state, "sameNetwork");
	for (const action of ["answer", "stop"] as const) {
		state = route(state, action);
		assert.equal(state.denied, action);
		assert.equal(state.leg, "granted");
	}
	state = route(state, "send");
	assert.equal(state.leg, "spent");
	assert.equal(route(state, "send").denied, "spent");
});
