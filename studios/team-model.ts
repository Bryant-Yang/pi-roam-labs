// One simulated shift. Both helpers save the last gate they saw (or ?), then work on a report.
// pi.subagents: fork ends BEFORE the turn that calls spawn. Both get the same explicit task.
export const previous = "A4";
export const current = "B8";
export const contexts = ["fresh", "fork"] as const;
export type Context = (typeof contexts)[number];
export type Shift = { taskGate: boolean; earlier: boolean; stopped?: Context; corrected?: Context };
export function draft(shift: Shift, context: Context) {
	if (shift.corrected === context || shift.taskGate) return current;
	if (context === "fresh") return "?";
	return shift.earlier ? current : previous;
}
export function correct(shift: Shift): Shift {
	if (!shift.stopped) return shift;
	return { ...shift, corrected: shift.stopped === "fresh" ? "fork" : "fresh" };
}

// pi.agent-to-agent/rules.ts: two live sessions with tools enabled, neither Admin at the other.
// One outbound message in this exercise. Tower only accepts replies, even on the same network.
export type Route = {
	sameNetwork: boolean;
	open: boolean;
	leg: "outbound" | "granted" | "spent";
	denied?: "network" | "inbox" | "answer" | "stop" | "spent";
};
export const initial: Route = { sameNetwork: false, open: false, leg: "outbound" };
export function route(state: Route, action: "sameNetwork" | "open" | "send" | "answer" | "stop"): Route {
	if (action === "sameNetwork" || action === "open") return { ...state, [action]: !state[action], denied: undefined };
	if (state.leg === "outbound") {
		if (!state.sameNetwork) return { ...state, denied: "network" };
		if (!state.open) return { ...state, denied: "inbox" };
		// Only a send creates a reply grant. No read or stop is issued on the outbound leg.
		return action === "send" ? { ...state, leg: "granted", denied: undefined } : state;
	}
	if (action !== "send") return { ...state, denied: action };
	if (state.leg === "spent") return { ...state, denied: "spent" };
	return { ...state, leg: "spent", denied: undefined };
}
