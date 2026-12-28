import assert from "node:assert/strict";
import { it } from "node:test";
import { sessionOf } from "@earendil-works/pi-roam/v1";
import type { ConversationKey } from "@earendil-works/pi-roam/v1/harness";
import { componentPage } from "@earendil-works/pi-roam/v1/testing/component";
import { SessionSideProvider } from "@earendil-works/pi-roam/v1/web/transcript";
import { waitFor } from "@testing-library/dom";
import { useState } from "react";
import { pane, RailButton, SessionLink } from "../rail.tsx";
import { type Bookmark, Resume } from "../resume.tsx";
import { Guide } from "../web.tsx";

it("labels the right drawer entry in all three host languages", async () => {
	const page = await componentPage({ language: "en" });
	page.render(
		<RailButton>
			<Guide />
		</RailButton>,
	);
	await page.loaded();
	for (const [language, name, title] of [
		["en", "Roam Labs", "Open Roam Labs on the right"],
		["zh-Hans", "实验室", "在右侧打开实验室"],
		["ja", "体験ラボ", "右側に体験ラボを開く"],
	] as const) {
		page.setLanguage(language);
		const entry = await page.screen.findByRole("button", { name });
		assert.equal(entry.title, title);
		assert.equal(entry.getAttribute("aria-pressed"), "false");
	}
});

it("hands a click during session loading to the ready side pane exactly once", { timeout: 9000 }, async () => {
	const page = await componentPage({ address: ({ pi, team }) => `/w/${pi}/${team}` });
	const opened: unknown[] = [];
	const side = {
		area: "test",
		open: (part: unknown) => {
			opened.push(part);
		},
	};
	function Frame({ ready }: { ready: boolean }) {
		return (
			<>
				<RailButton>
					<Guide />
				</RailButton>
				{ready && (
					<SessionSideProvider value={side}>
						<SessionLink
							session={sessionOf(page.team)}
							conversation={"test" as ConversationKey}
							open={() => side.open(pane)}
						/>
					</SessionSideProvider>
				)}
			</>
		);
	}
	page.render(<Frame ready={false} />);
	await page.user.click(await page.screen.findByRole("button", { name: "Roam Labs" }));
	await page.screen.findByRole("button", { name: "Close the Roam Labs panel" });
	assert.deepEqual(opened, []);
	page.render(<Frame ready />);
	await waitFor(() => assert.equal(!!document.querySelector("[data-labs-dismiss]"), false));
	assert.equal(opened.length, 1);
	assert.equal(opened[0], pane);
});

// Unmount the whole panel, not just a hidden tab. A visit is data, not a kept React tree.
async function panel(start: Bookmark = { section: "sims" }) {
	const page = await componentPage({ language: "en" });
	let bookmark = start;
	const read = () => bookmark;
	const save = (next: Bookmark) => {
		bookmark = structuredClone(next);
	};
	const sends: string[] = [];
	function Host() {
		const [open, setOpen] = useState(true);
		return (
			<>
				<button type="button" onClick={() => setOpen(!open)}>
					Toggle panel
				</button>
				{open && (
					<Resume read={read} save={save}>
						<Guide
							inSession
							submit={async (text) => {
								sends.push(text);
								return true;
							}}
						/>
					</Resume>
				)}
			</>
		);
	}
	page.render(<Host />);
	await page.loaded();
	const button = (name: string | RegExp) => page.screen.getByRole("button", { name });
	const press = async (name: string | RegExp) => page.user.click(button(name));
	const cycle = async () => {
		await press("Toggle panel");
		assert.equal(document.querySelector("[data-roam-playground]"), null);
		await press("Toggle panel");
		assert.deepEqual(sends, []);
	};
	const flip = async (name: string) => page.user.click(page.screen.getByRole("checkbox", { name }));
	return { page, read, cycle, press, button, flip };
}

it(
	"resumes the current dispatch and radio exchange; Start over drops the previous draft",
	{ timeout: 18000 },
	async () => {
		const { cycle, button, press, flip, read } = await panel();
		await press(/^SIM 02/);
		await press("Spawn both");
		await press("Stop fresh");
		await cycle();
		assert.equal(read().shift?.stopped, "fresh");
		await press("Send B8 to fork");
		await press("Route B8");
		await flip("Same agent network");
		await flip("Open Crew inbox");
		await press("Send to Crew");
		await cycle();
		assert.equal(read().step, 1);
		assert.equal("shift" in read(), false);
		await press("Reply to Tower");
		await press("Try a new case");
		await press(/Put the date in the task/);
		await cycle();
		assert.ok(!button("I verified this").hasAttribute("disabled"));
		await press("Start over");
		await cycle();
		assert.ok(button("Spawn both"));
		assert.equal("radio" in read(), false);
	},
);

it("resumes costs and the advanced walk without leaking state to the builder", { timeout: 18000 }, async () => {
	const { page, press, cycle, read, flip, button } = await panel();
	await press(/^SIM 03/);
	await flip("Allow inline system updates");
	await page.user.click(page.screen.getByText(/Advanced: compare/));
	await press(/^Add history/);
	await cycle();
	assert.equal(document.querySelector("[data-cost]")?.textContent, "26 / 90");
	assert.equal(document.querySelector("details")?.open, true);
	await press(/^Change working/);
	await press("Back to list");
	await press(/^SIM 04/);
	await press("Code mode");
	await press("Team rule");
	await press("Viewer");
	await press("Run review");
	await cycle();
	assert.equal("walk" in read(), false);
	assert.equal("inline" in read(), false);
	assert.equal(read().setup?.role, "viewer");
	assert.ok(button("I verified this").hasAttribute("disabled"));
	await press(/Check the agent’s role/);
	await cycle();
	assert.ok(!button("I verified this").hasAttribute("disabled"));
});

it("keeps the lesson search but forgets a pasted code and a pending reset", { timeout: 13000 }, async () => {
	const { page, cycle, press, read, button } = await panel({ section: "labs" });
	await page.user.type(page.screen.getByRole("searchbox"), "lab 07");
	await press(/^LAB 07/);
	await press("I verified this");
	await cycle();
	await press("Back to list");
	assert.equal(page.screen.getAllByRole("button", { name: /^LAB / }).length, 1);
	assert.equal(document.activeElement?.getAttribute("data-lesson"), "lab07");
	await press("Guide");
	await page.user.type(page.screen.getByPlaceholderText(/Paste a progress/), "not-a-checkpoint");
	await press(/^Reset progress/);
	assert.ok(button(/^Clear all/));
	await cycle();
	assert.ok(!JSON.stringify(read()).includes("not-a-checkpoint"));
	assert.equal(page.screen.queryByText(/^Clear all/), null);
	assert.equal((page.screen.getByPlaceholderText(/Paste a progress/) as HTMLInputElement).value, "");
	await press("Back to list");
	page.screen.getByText("1 / 17");
});
