import { defineFacet, Translations, uuidv7 } from "@earendil-works/pi-roam/v1";
import { AgentConversation } from "@earendil-works/pi-roam/v1/sessions";
import {
	AutoAwesomeIcon,
	appView,
	homePath,
	plugin,
	useAction,
	useHeld,
	useMessages,
	usePageSlot,
} from "@earendil-works/pi-roam/v1/web";
import { CodingRailSections } from "@earendil-works/pi-roam/v1/web/coding";
import { type HomeTileProps, homePart, type PixelGlyph } from "@earendil-works/pi-roam/v1/web/home";
import { SessionParts, type SidePartProps, sidePart } from "@earendil-works/pi-roam/v1/web/transcript";
import { useLayoutEffect, useRef } from "react";
import { Desk, type Submit } from "./desk.tsx";
import { type Choice, choice, language, progress } from "./model.ts";
import { app, messages, playground } from "./plugin.ts";
import { GuideFlag, pane, RailButton, SessionLink, usePanelLink, useVisit } from "./rail.tsx";

import { Resume } from "./resume.tsx";

const web = plugin("bryant.playground");

const historySlot = web.pageSlot<string[]>("tried", { initial: [], stored: { version: 1, parse: progress } });
const verifiedSlot = web.pageSlot<string[]>("verified", { initial: [], stored: { version: 1, parse: progress } });
const localeSlot = web.pageSlot<Choice>("language", { initial: "auto", stored: { version: 1, parse: choice } });
export function Guide({ submit, inSession = false }: { submit?: Submit; inSession?: boolean }) {
	const [tried, setTried] = usePageSlot(historySlot);
	const [done, setDone] = usePageSlot(verifiedSlot);
	const [pref, setPref] = usePageSlot(localeSlot);
	const { locale } = useMessages(messages);
	return (
		<Desk
			locale={language(pref, locale ?? navigator.language)}
			pref={pref}
			onLanguage={setPref}
			tried={tried}
			setTried={setTried}
			done={done}
			setDone={setDone}
			submit={submit}
			inSession={inSession}
		/>
	);
}
function LabsRail() {
	return (
		<RailButton>
			<Guide />
		</RailButton>
	);
}
const NO_READ = [] as const;
function Pane({ session, conversation }: SidePartProps<undefined>) {
	usePanelLink();
	const visit = useVisit(session, conversation);
	// No transcript or files requested: just the capability to submit as the signed-in person.
	const hold = useHeld(AgentConversation, { session, conversation }, NO_READ);
	const sender = hold.kind === "ready" ? hold.held.can.send : undefined;
	const action = useAction(sender);
	// Reuse the request ID on uncertain delivery. Never automatically resend.
	const attempts = useRef(new Map<string, ReturnType<typeof uuidv7>>());
	const submit: Submit | undefined = sender
		? async (prompt) => {
				const key = JSON.stringify([session, conversation, prompt]);
				const requestId = attempts.current.get(key) ?? uuidv7();
				attempts.current.set(key, requestId);
				const res = await action.run((ctx) =>
					sender.submit({ parts: [prompt], whenBusy: "followUp", to: "agent", requestId }, ctx),
				);
				if (res.kind === "done") attempts.current.delete(key);
				return res.kind === "done";
			}
		: undefined;
	return (
		<Resume key={`${session}:${conversation}`} read={visit.read} save={visit.set}>
			<Guide inSession submit={submit} />
		</Resume>
	);
}
const glyph: PixelGlyph = {
	columns: 6,
	cells: [
		[0, 0, "cyan"],
		[0, 1, "cyan"],
		[0, 4, "yellow"],
		[0, 5, "yellow"],
		[1, 0, "cyan"],
		[1, 2, "blue"],
		[1, 3, "coral"],
		[1, 5, "yellow"],
		[2, 0, "cyan"],
		[2, 2, "blue"],
		[2, 3, "coral"],
		[2, 5, "yellow"],
		[3, 0, "cyan"],
		[3, 1, "cyan"],
		[3, 4, "yellow"],
		[3, 5, "yellow"],
		[4, 2, "blue"],
		[4, 3, "coral"],
	],
};
function Tile({ onTile }: HomeTileProps) {
	const { t } = useMessages(messages);
	const title = t("title");
	useLayoutEffect(() => {
		onTile({ title, glyph, path: homePath([], app) });
	}, [title, onTile]);
	return null;
}
export default defineFacet((_host, self) => {
	const title = messages.message("title");
	self.contribute(Translations, messages.translations);
	appView(self, { id: app, title, icon: AutoAwesomeIcon, component: () => <Guide /> });
	homePart(self, { slot: "tile", part: playground.id("tile"), component: Tile });
	self.contribute(CodingRailSections, [
		{ slot: "header", part: playground.id("rail"), order: 3, component: LabsRail },
	]);
	self.contribute(SessionParts, [
		sidePart({ token: pane, title, icon: GuideFlag, placement: "beside", component: Pane, commands: SessionLink }),
	]);
});
