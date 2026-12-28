// A fresh turn, one known Markdown document ID and no copy of the plan in the prompt.
// Pi Roam 1.12: pi:harness › Code mode; pi.markdown-documents › Rules, contract.ts and worker.ts.
export type ReviewSetup = {
	provider: boolean;
	markdown: boolean;
	codeMode: boolean;
	rule: boolean;
	role: "none" | "viewer" | "participant";
};

export const initialReview: ReviewSetup = {
	provider: true,
	markdown: true,
	codeMode: false,
	rule: false,
	role: "participant",
};

function blockedBy(s: ReviewSetup) {
	if (!s.provider) return "provider";
	if (!s.markdown) return "markdown";
	if (!s.codeMode) return "codeMode";
	if (s.role === "none") return "role";
}

export function review(s: ReviewSetup) {
	const block = blockedBy(s);
	const read = !block;
	const write = read && s.role === "participant";
	// The rehearsal starts at 08:45 for a 09:00 launch. The 30-minute minimum
	// comes from this team's instructions, not from the document or the platform.
	const minutes = read ? 9 * 60 - (8 * 60 + 45) : undefined;
	const shortfall = minutes !== undefined && s.rule ? 30 - minutes : undefined;
	const outcome = block ?? (!s.rule ? "noRule" : write ? "excess" : "ready");
	return { read, write, minutes, shortfall, outcome } as const;
}
