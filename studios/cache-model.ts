// A comparison of *rendered requests*. Real systems have token-level prefixes,
// min lengths, TTLs, write charges, etc. No currency or provider prices here.
export const previous = "ST123456";
export const edits = ["cwd", "tools", "history", "tail"] as const;
export type Edit = (typeof edits)[number];
export function simulate(edit: Edit, inline: boolean, warm: boolean) {
	const updated =
		edit === "tail" || (inline && (edit === "cwd" || edit === "tools"))
			? `${previous}Δ`
			: edit === "cwd"
				? "XT123456"
				: edit === "tools"
					? "SX123456"
					: "ST12X456";
	let prefix = 0;
	while (prefix < previous.length && previous[prefix] === updated[prefix]) prefix++;
	const read = warm ? prefix : 0;
	const fresh = updated.length - read;
	return { updated, prefix, read, fresh, points: read * 2 + fresh * 10, full: updated.length * 10 };
}
