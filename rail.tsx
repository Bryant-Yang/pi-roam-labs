import { Button } from "@earendil-works/elanor-react";
import type { Host } from "@earendil-works/pi-roam/v1";
import {
	homePath,
	navigate,
	plugin,
	slotOf,
	useHost,
	useMessages,
	useNarrowViewport,
} from "@earendil-works/pi-roam/v1/web";
import { useSessionTabs } from "@earendil-works/pi-roam/v1/web/coding";
import { useRoute } from "@earendil-works/pi-roam/v1/web/kit";
import { usePaneShown } from "@earendil-works/pi-roam/v1/web/layout";
import { type SideCommandsProps, useSessionSide } from "@earendil-works/pi-roam/v1/web/transcript";
import { useLayoutEffect, useSyncExternalStore } from "react";
import { app, messages } from "./plugin.ts";
import css from "./rail.module.css";
import type { Bookmark } from "./resume.tsx";

const web = plugin("bryant.playground");
export const pane = web.sidePart<undefined>("guide");
const visits = web.pageSlot<Bookmark>("visit-v1", { initial: {} });
export function useVisit(session: string, conversation: string) {
	return slotOf(useHost(), visits, JSON.stringify([session, conversation]));
}

// The rail and the session area are siblings. Keep only their live UI actions,
// never a conversation, a sender, or a callback in a stored page slot.
type Handle = { area: string; run: () => void };
function channel() {
	const targets = new Set<Handle>();
	const panels = new Set<Handle>();
	const listeners = new Set<() => void>();
	const notify = () => {
		for (const listener of listeners) listener();
	};
	function mount(list: Set<Handle>, handle: Handle) {
		list.add(handle);
		notify();
		return () => {
			list.delete(handle);
			notify();
		};
	}
	// Do not guess a target if a host happens to place several session frames.
	function current() {
		if (targets.size !== 1) return;
		const [target] = targets;
		return [...panels].find((p) => p.area === target.area) ?? target;
	}
	return {
		register: (target: Handle) => mount(targets, target),
		shown: (panel: Handle) => mount(panels, panel),
		subscribe: (fn: () => void) => {
			listeners.add(fn);
			return () => {
				listeners.delete(fn);
			};
		},
		state: () => {
			const handle = current();
			return !handle ? "app" : panels.has(handle) ? "close" : "open";
		},
		toggle: () => {
			const handle = current();
			if (handle) handle.run();
			else navigate(homePath([], app));
		},
	};
}
const channels = new WeakMap<Host, ReturnType<typeof channel>>();
function useRail() {
	const host = useHost();
	let link = channels.get(host);
	if (!link) {
		link = channel();
		channels.set(host, link);
	}
	return link;
}

// A side entry's commands live in the session frame even when its tab is closed.
export function SessionLink({ session, conversation }: SideCommandsProps<undefined>) {
	const side = useSessionSide();
	const link = useRail();
	const route = useRoute();
	const visit = useVisit(session, conversation);
	const addressed = route.kind === "target" && route.target.kind === "workspace" && route.target.workspace === session;
	useLayoutEffect(() => {
		if (side && addressed)
			return link.register({
				area: side.area,
				run: () => {
					if (!visit.read().section) visit.set({ section: "sims" });
					side.open(pane);
				},
			});
	}, [side, link, addressed, visit]);
	return null;
}

// Our own component, not a shared glyph or translated title: SessionTab exposes
// the entry's icon, but not its part id. Never close the focused tab by default.
export function GuideFlag() {
	return (
		<svg
			aria-hidden="true"
			width="20"
			height="20"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeLinecap="round"
			strokeLinejoin="round"
			strokeWidth="1.8"
		>
			<path d="M5 21V4c5-4 9 4 15 0v10c-6 4-10-4-15 0" />
		</svg>
	);
}
export function usePanelLink() {
	const tabs = useSessionTabs();
	const side = useSessionSide();
	const link = useRail();
	const shown = usePaneShown();
	const tab = tabs?.views.find((v) => v.kind === "part" && v.icon === GuideFlag && v.closable);
	useLayoutEffect(() => {
		if (side && shown && tab && tabs) return link.shown({ area: side.area, run: () => tabs.close([tab.pane]) });
	}, [side, tabs, tab, shown, link]);
}
export function RailButton() {
	const link = useRail();
	const state = useSyncExternalStore(link.subscribe, link.state);
	const { t } = useMessages(messages);
	const phone = useNarrowViewport();
	function toggle() {
		// Same-address navigation dismisses the host sheet first. A tab close
		// replaces the underlying entry; it cannot dismiss the drawer by itself.
		if (phone) navigate(location.pathname + location.search);
		link.toggle();
	}
	return (
		<Button
			hierarchy="tertiary"
			className={css.rail}
			iconStart={<GuideFlag />}
			data-playground-rail={state}
			aria-pressed={state === "app" ? undefined : state === "close"}
			title={t(state)}
			onClick={toggle}
		>
			<span className={css.label}>{t("rail")}</span>
		</Button>
	);
}
