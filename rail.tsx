import { Button, Drawer, IconButton } from "@earendil-works/elanor-react";
import type { Host } from "@earendil-works/pi-roam/v1";
import {
	CloseIcon,
	navigate,
	plugin,
	slotOf,
	useHost,
	useMessages,
	useNarrowViewport,
	useSheet,
} from "@earendil-works/pi-roam/v1/web";
import { useSessionTabs } from "@earendil-works/pi-roam/v1/web/coding";
import { useRoute } from "@earendil-works/pi-roam/v1/web/kit";
import { usePaneShown } from "@earendil-works/pi-roam/v1/web/layout";
import { type SideCommandsProps, useSessionSide } from "@earendil-works/pi-roam/v1/web/transcript";
import { type ReactNode, useLayoutEffect, useSyncExternalStore } from "react";
import { messages } from "./plugin.ts";
import css from "./rail.module.css";
import { type Bookmark, Resume } from "./resume.tsx";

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
			return !handle ? "preview" : panels.has(handle) ? "close" : "open";
		},
		toggle: () => current()?.run(),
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
// The start screen and non-session views have no session grid. Keep Coding
// mounted and use an end drawer with a separate, send-free visit instead.
export function RailButton({ children }: { children: ReactNode }) {
	const link = useRail();
	const target = useSyncExternalStore(link.subscribe, link.state);
	const { t } = useMessages(messages);
	const phone = useNarrowViewport();
	const sheet = useSheet();
	const preview = sheet.isOpen("labs");
	const visit = slotOf(useHost(), visits, "preview");
	const state = preview ? "close" : target;
	// A click can beat the conversation's first load. Only promote a drawer
	// still open on this screen; navigating away ends its sheet automatically.
	useLayoutEffect(() => {
		if (target === "preview" || !sheet.isOpen("labs")) return;
		sheet.close();
		if (link.state() === "open") link.toggle();
	}, [target, sheet, link]);
	function toggle() {
		if (preview) return sheet.close();
		// Dismiss the phone's navigation drawer before opening the right one.
		if (phone) navigate(location.pathname + location.search);
		if (target === "preview") sheet.open("labs");
		else link.toggle();
	}
	return (
		<>
			<Button
				hierarchy="tertiary"
				className={css.rail}
				iconStart={<GuideFlag />}
				data-playground-rail={state}
				aria-pressed={state === "close"}
				title={t(state)}
				onClick={toggle}
			>
				<span className={css.label}>{t("rail")}</span>
			</Button>
			<Drawer.Root
				open={preview}
				swipeDirection="right"
				modal={phone}
				disablePointerDismissal={!phone}
				onOpenChange={(next) => {
					if (!next) sheet.close();
				}}
			>
				<Drawer.Portal>
					{phone && <Drawer.Backdrop />}
					<Drawer.Viewport>
						<Drawer.Popup className={css.panel}>
							<div className={css.bar}>
								<Drawer.Title className={css.caption}>{t("local")}</Drawer.Title>
								<IconButton
									hierarchy="tertiary"
									aria-label={t("close")}
									data-labs-dismiss=""
									onClick={sheet.close}
								>
									<CloseIcon />
								</IconButton>
							</div>
							<Resume read={visit.read} save={visit.set}>
								{children}
							</Resume>
						</Drawer.Popup>
					</Drawer.Viewport>
				</Drawer.Portal>
			</Drawer.Root>
		</>
	);
}
