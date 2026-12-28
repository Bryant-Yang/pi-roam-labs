import { createContext, type ReactNode, type RefObject, useContext, useLayoutEffect, useState } from "react";
import type { Filter, Section } from "./model.ts";
import type { ReviewSetup } from "./studios/builder-model.ts";
import type { Edit } from "./studios/cache-model.ts";
import type { Preview } from "./studios/memory-model.ts";
import type { Route, Shift } from "./studios/team-model.ts";

// Opt in only local lesson controls and navigation. Never keep confirmations,
// delivery state, clipboard contents, a pasted progress code, or destructive actions.
type Fields = {
	section: Section;
	focus: number | "help" | null;
	filter: Filter;
	query: string;
	unlocked: string[];
	top: number;
	listTop: number;
	second: boolean;
	power: number;
	prediction: number | undefined;
	decision: number | undefined;
	expanded: boolean;
	walk: number;
	guess: number | undefined;
	applied: number | undefined;
	endings: number[];
	ticket: Preview;
	memoryAnswer: number | undefined;
	live: boolean;
	shift: Shift;
	radio: Route;
	step: number;
	teamAnswer: number | undefined;
	edit: Edit;
	inline: boolean;
	warm: boolean;
	changed: boolean;
	cacheAnswer: number | undefined;
	setup: ReviewSetup;
	ran: boolean;
	builderAnswer: number | undefined;
};
export type Bookmark = Partial<Fields>;
type Visit = { start: Bookmark; live: Bookmark };
const Context = createContext<Visit | undefined>(undefined);
// Restore once, not every time an exercise starts over. On panel teardown the
// parent captures just the currently mounted controls, before children unmount.
export function Resume({
	read,
	save,
	children,
}: {
	read: () => Bookmark;
	save: (value: Bookmark) => void;
	children: ReactNode;
}) {
	const [visit] = useState<Visit>(() => ({ start: read(), live: {} }));
	useLayoutEffect(() => {
		visit.start = {};
		return () => save({ ...visit.live });
	}, [save, visit]);
	return <Context.Provider value={visit}>{children}</Context.Provider>;
}
export function useDraft<K extends keyof Fields>(key: K, initial: Fields[K]) {
	const visit = useContext(Context);
	const pair = useState<Fields[K]>(() => visit?.start[key] ?? initial);
	const [value] = pair;
	useLayoutEffect(() => {
		if (!visit) return;
		visit.live[key] = value;
		return () => {
			delete visit.live[key];
		};
	}, [key, value, visit]);
	return pair;
}
export function usePanelScroll(scroll: RefObject<HTMLDivElement | null>, position: RefObject<number>) {
	const visit = useContext(Context);
	useLayoutEffect(() => {
		const el = scroll.current;
		if (!visit || !el) return;
		position.current = visit.start.listTop ?? 0;
		if (visit.start.top !== undefined) el.scrollTop = visit.start.top;
		const remember = () => {
			visit.live.top = el.scrollTop;
			visit.live.listTop = position.current;
		};
		remember();
		el.addEventListener("scroll", remember, { passive: true });
		return () => el.removeEventListener("scroll", remember);
	}, [visit, scroll, position]);
}
export function More({ className, title, children }: { className: string; title: string; children: ReactNode }) {
	const [expanded, setExpanded] = useDraft("expanded", false);
	return (
		<details className={className} open={expanded} onToggle={(e) => setExpanded(e.currentTarget.open)}>
			<summary>{title}</summary>
			{children}
		</details>
	);
}
