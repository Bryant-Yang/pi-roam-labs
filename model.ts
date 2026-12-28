export type Locale = "zh" | "en" | "ja";
export type Choice = Locale | "auto";
export function choice(value: unknown): Choice | undefined {
	return value === "auto" || value === "en" || value === "zh" || value === "ja" ? value : undefined;
}
export function language(pref: Choice, host?: string): Locale {
	if (pref !== "auto") return pref;
	const code = host?.toLowerCase().split(/[-_]/)[0];
	return code === "zh" || code === "ja" ? code : "en";
}
export const labInfo = [
	["canvas", "pi.html-widgets"],
	["canvas", "pi.canvas"],
	["canvas", "pi.markdown-documents"],
	["multi", "pi.vcs · pi.git"],
	["multi", "pi.terminals"],
	["multi", "pi.subagents"],
	["multi", "pi.agent-to-agent"],
	["xray", "pi.debug"],
	["xray", "pi.context · pi.search"],
	["craft", "pi.things · pi.tools"],
	["craft", "codemode · pi.model-tools"],
	["craft", "pi.control"],
	["hardcore", "pi-codemode"],
	["xray", "pi-durable · pi.system"],
	["hardcore", "pi-images"],
	["multi", "pi.things · Inbox"],
	["craft", "Component tokens"],
] as const;
export const topics = [
	"QuickJS · Durable",
	"Widget · Plugin",
	"Radius · Tailscale",
	"Branded ID",
	"Places · Things · Roles",
	"Ghostty · WASM",
	"beforeTool · Inbox",
	"Schema · MCP · AI",
	"Device Policy · Testing",
	"Durable · allSettled",
	"Files · SSH",
];
export const sections = ["sims", "labs", "cards"] as const;
export type Section = (typeof sections)[number];

export const filters = ["all", "canvas", "multi", "xray", "craft", "hardcore"] as const;
export type Filter = (typeof filters)[number];
export const tags = { labs: "LAB", cards: "CARD", sims: "SIM" };
export function tag(s: Section, i: number) {
	return `${tags[s]} ${String(i + 1).padStart(2, "0")}`;
}
// Storage IDs do not follow the display order. Existing checks stay with the same content.
const studioIds = ["memory", "team", "sim01", "builder"];
const extraCards = ["sim02", "sim03"];
const firstExtra = topics.length - extraCards.length;
export const sizes: Record<Section, number> = { labs: labInfo.length, cards: topics.length, sims: studioIds.length };
export function key(s: Section, i: number) {
	if (s === "sims") return studioIds[i];
	if (s === "cards" && i >= firstExtra) return extraCards[i - firstExtra];
	return tag(s, i).replace(" ", "").toLowerCase();
}
export const keys = sections.flatMap((s) => Array.from({ length: sizes[s] }, (_, i) => key(s, i)));
export function progress(value: unknown): string[] | undefined {
	if (!Array.isArray(value) || value.length > keys.length || value.some((x) => !keys.includes(x))) return;
	return keys.filter((x) => value.includes(x));
}
// Allow only known identifiers. An import never restores instructions or other widget state.
export function decode(raw: string): string[] | undefined {
	if (raw.length > 4096 || !raw.trim()) return;
	try {
		const v = JSON.parse(raw);
		if (Array.isArray(v)) return progress(v);
		if (v && typeof v === "object") {
			const ids = Object.keys(v);
			if (
				!ids.length ||
				ids.some((x) => !x.startsWith("done:") || !keys.includes(x.slice(5)) || typeof v[x] !== "boolean")
			)
				return;
			return keys.filter((x) => v[`done:${x}`] === true);
		}
	} catch {
		/* Plain list of original lab numbers below. */
	}
	const parts = raw.trim().split(/[，,\s、]+/);
	if (parts.every((p) => /^(0?[1-9]|1[0-7])$/.test(p)))
		return [...new Set(parts.map((x) => key("labs", Number(x) - 1)))];
}
export function merge(a: string[], b: string[]) {
	return keys.filter((x) => a.includes(x) || b.includes(x));
}
export function matches(query: string, terms: string[]) {
	const norm = (s: string) => s.normalize("NFKC").toLowerCase();
	const source = norm(terms.join(" "));
	return norm(query)
		.trim()
		.split(/\s+/)
		.every((token) => source.includes(token));
}

// v1 marks included deliveries, so retain them as attempts, never as verifications.
export function readCode(raw: string) {
	if (raw.length > 4096) return;
	try {
		const data = JSON.parse(raw);
		if (data?.v === 2) {
			if (Object.keys(data).length !== 3) return;
			const tried = progress(data.tried),
				verified = progress(data.verified);
			if (tried && verified) return { tried, verified };
			return;
		}
	} catch {
		/* Legacy numbers are not JSON. */
	}
	const tried = decode(raw);
	if (tried) return { tried, verified: [] as string[] };
}
export function writeCode(tried: string[], verified: string[]) {
	return JSON.stringify({ v: 2, tried: tried.filter((id) => !verified.includes(id)), verified });
}
