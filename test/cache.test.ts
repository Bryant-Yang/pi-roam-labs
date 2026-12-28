import assert from "node:assert/strict";
import { it } from "node:test";
import { edits, simulate } from "../studios/cache-model.ts";

it("estimates hypothetical input points separately from prefix eligibility", () => {
	assert.deepEqual(simulate("cwd", true, true), {
		updated: "ST123456Δ",
		prefix: 8,
		read: 8,
		fresh: 1,
		points: 26,
		full: 90,
	});
	assert.equal(simulate("cwd", false, true).prefix, 0);
	assert.equal(simulate("tools", false, true).prefix, 1);
	assert.equal(simulate("history", true, true).prefix, 4);
	for (const edit of edits)
		for (const flag of [true, false]) {
			const hot = simulate(edit, flag, true);
			const cold = simulate(edit, flag, false);
			assert.equal(hot.prefix, cold.prefix);
			assert.equal(cold.read, 0);
			assert.equal(cold.full, cold.points);
			assert.equal(hot.points, hot.full - hot.prefix * 8);
			assert.equal(hot.updated.length, hot.read + hot.fresh);
		}
});
