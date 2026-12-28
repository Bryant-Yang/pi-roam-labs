import assert from "node:assert/strict";
import { it } from "node:test";
import { initialReview, review } from "../studios/builder-model.ts";

const configured = { ...initialReview, codeMode: true, rule: true };

it("stops before revealing the plan when any link in the document read path is missing", () => {
	assert.equal(review(initialReview).outcome, "codeMode");
	for (const gate of ["provider", "markdown", "codeMode", "role"] as const) {
		const blocked = review({ ...configured, [gate]: gate === "role" ? "none" : false });
		assert.deepEqual(blocked, { read: false, write: false, minutes: undefined, shortfall: undefined, outcome: gate });
	}
});

it("instructions supply the rehearsal criterion but cannot revoke Write; Viewer keeps the finding", () => {
	assert.deepEqual(review({ ...configured, rule: false }), {
		read: true,
		write: true,
		minutes: 15,
		shortfall: undefined,
		outcome: "noRule",
	});
	assert.deepEqual(review(configured), { read: true, write: true, minutes: 15, shortfall: 15, outcome: "excess" });
	assert.deepEqual(review({ ...configured, role: "viewer" }), {
		read: true,
		write: false,
		minutes: 15,
		shortfall: 15,
		outcome: "ready",
	});
});
