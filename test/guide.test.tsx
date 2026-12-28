import assert from "node:assert/strict";
import { it } from "node:test";
import { componentPage } from "@earendil-works/pi-roam/v1/testing/component";
import { homePath, useRegistry } from "@earendil-works/pi-roam/v1/web";
import { HomeParts, type HomeTile } from "@earendil-works/pi-roam/v1/web/home";
import { SessionParts } from "@earendil-works/pi-roam/v1/web/transcript";
import { waitFor } from "@testing-library/dom";
import { useState } from "react";
import { en } from "../content/en.ts";
import { app, playground } from "../plugin.ts";
import { setup } from "../practice.ts";
import { Guide } from "../web.tsx";

it(
	"allows explicit submission only, previews the exact text and keeps failure unmarked",
	{ timeout: 12000 },
	async () => {
		const page = await componentPage();
		page.setLanguage("en");
		const attempts: string[] = [];
		page.render(
			<Guide
				inSession
				submit={async (p) => {
					attempts.push(p);
					return attempts.length > 1;
				}}
			/>,
		);
		const click = async (name: RegExp) => page.user.click(await page.screen.findByRole("button", { name }));
		await click(/^LAB 01/);
		assert.equal(document.querySelector("pre")?.textContent, en.labs[0].prompt);
		await click(/^Try in/);
		await click(/^Cancel/);
		await click(/^Try in/);
		assert.ok(document.activeElement?.matches('section[aria-label="Send to Pi"]'));
		await page.user.keyboard("{Escape}");
		assert.ok(document.activeElement?.matches("[data-try]"));
		assert.equal(document.querySelector("[data-send]"), null);
		assert.equal(attempts.length, 0);
		await click(/^Try in/);
		await click(/^Send to Pi/);
		await page.screen.findByText(/Delivery not confirmed/);
		assert.ok(page.screen.getByText("I verified this"));
		await click(/^Try in/);
		await click(/^Send to Pi/);
		await page.screen.findByText(/Sent to Pi/);
		assert.ok(page.screen.getByText("I verified this"));
		assert.equal(page.screen.queryByText("Verified"), null);
		await click(/^I verified/);
		assert.ok(page.screen.getByText("Verified"));
		assert.deepEqual(attempts, [en.labs[0].prompt, en.labs[0].prompt]);
		await click(/^Back to list/);
		await waitFor(() => assert.equal(document.activeElement?.getAttribute("data-lesson"), "lab01"));
	},
);

it(
	"shows a read-only home app with localized cards and working simulations at phone width",
	{ timeout: 12000 },
	async () => {
		const page = await componentPage();
		await page.setViewport({ width: 375, height: 790, phone: true });
		page.setLanguage("en");
		page.render(<Guide />);
		const click = async (name: RegExp) => page.user.click(await page.screen.findByRole("button", { name }));
		await click(/^Labs/);
		await click(/^LAB 01/);
		assert.equal(page.screen.queryByText("Try in this session"), null);
		await click(/^Back to list/);
		await click(/^Field notes/);
		assert.equal(page.screen.getAllByRole("button", { name: /^CARD / }).length, 11);
		await click(/^Simulations/);
		await click(/^SIM 03/);
		await page.user.click(page.screen.getByText(/Advanced: compare/));
		await click(/^Add history/);
		await click(/^Change working/);
		assert.equal(page.screen.queryByText(/Allow mid-chat/), null);
		await click(/Only B/);
		await click(/Allow mid-chat/);
		await page.screen.findByText(/retains eight/);
		await click(/^Back to list/);
		page.setLanguage("ja");
		await page.screen.findByText("キャッシュ費用ラボ");
		page.setLanguage("zh-Hans");
		await page.screen.findByText("缓存成本实验室");
		const root = document.querySelector("[data-roam-playground]")!;
		assert.ok(root.scrollWidth <= root.clientWidth + 1);
	},
);

it("registers a localized Home tile and a distinct session + menu item", async () => {
	const page = await componentPage({ language: "zh-Hans", colorScheme: "dark" });
	function Entrances() {
		const parts = useRegistry(HomeParts);
		const side = useRegistry(SessionParts);
		const Tile = parts?.get(playground.id("tile"))?.value.component;
		const [shown, setShown] = useState<HomeTile | null>(null);
		const entry = side?.find((e) => e.part === playground.id("guide"));
		return (
			<>
				{Tile && <Tile onTile={setShown} />}
				{shown && <span data-path={shown.path}>{shown.title}</span>}
				<span>{entry?.slot === "side" ? entry.opens : "missing"}</span>
			</>
		);
	}
	page.render(<Entrances />);
	const tile = await page.screen.findByText("Pi Roam 实验室");
	assert.equal(tile.getAttribute("data-path"), homePath([], app));
	await page.screen.findByText("menu");
	page.setLanguage("ja");
	await page.screen.findByText("Pi Roam 体験ラボ");
});

it("keeps a localized search, merges progress, and requires a second action for reset", { timeout: 9000 }, async () => {
	const page = await componentPage({ as: "viewer", language: "en" });
	page.render(<Guide inSession />);
	await page.loaded();
	const click = async (name: RegExp) => page.user.click(page.screen.getByRole("button", { name }));
	const search = page.screen.getByRole("searchbox");
	await page.user.type(search, "lab 07");
	assert.equal(document.querySelectorAll("[data-lesson]").length, 1);
	await click(/^LAB 07/);
	assert.equal(page.screen.queryByText("Try in this session"), null);
	await click(/^I verified/);
	await click(/^Back to list/);
	assert.equal(page.screen.getAllByRole("button", { name: /^LAB / }).length, 1);
	await click(/^Guide$/);
	await page.user.type(page.screen.getByPlaceholderText(/Paste a progress/), "1, 3");
	await click(/^Merge/);
	assert.equal(
		document.querySelector<HTMLInputElement>("input[readonly]")?.value,
		'{"v":2,"tried":["lab01","lab03"],"verified":["lab07"]}',
	);
	await click(/^Reset progress/);
	await click(/^Cancel/);
	await click(/^Back to list/);
	page.screen.getByText(/1 \/ 17/);
	await click(/^Guide$/);
	await click(/^Reset progress/);
	await click(/^Clear all/);
	await click(/^Back to list/);
	page.screen.getByText(/0 \/ 17/);
});

it("separates the two turns and never passes the setup to the second prompt", { timeout: 10000 }, async () => {
	const page = await componentPage({ language: "en" });
	const sent: string[] = [];
	page.render(
		<Guide
			inSession
			submit={async (prompt) => {
				sent.push(prompt);
				return true;
			}}
		/>,
	);
	const click = async (name: RegExp) => page.user.click(await page.screen.findByRole("button", { name }));
	await click(/^LAB 06/);
	assert.equal(document.querySelector("pre")?.textContent, setup.en);
	assert.ok(page.screen.getByRole("button", { name: "I verified this" }).hasAttribute("disabled"));
	await click(/^Try in/);
	await click(/^Send to Pi/);
	await page.screen.findByText(/Sent to Pi/);
	await click(/^Pi has replied/);
	assert.deepEqual(sent, [setup.en]);
	assert.equal(document.querySelector("pre")?.textContent, en.labs[5].prompt);
	await click(/^Try in/);
	await click(/^Send to Pi/);
	await page.screen.findByText(/Sent to Pi/);
	assert.deepEqual(sent, [setup.en, en.labs[5].prompt]);
	assert.equal(page.screen.queryByText("Verified"), null);
});
it(
	"offers a prediction, then a reason, and lets the reader retry a different outcome",
	{ timeout: 12000 },
	async () => {
		const page = await componentPage({ language: "en", colorScheme: "dark" });
		await page.setViewport({ width: 320, height: 635, phone: true });
		page.render(<Guide />);
		await page.loaded();
		const click = async (name: RegExp) => page.user.click(page.screen.getByRole("button", { name }));
		await click(/^Field notes/);
		await click(/^CARD 06/);
		assert.equal(document.querySelector("ol"), null);
		await click(/Yes, always/);
		page.screen.getByText("Compare with:", { exact: false });
		assert.equal(document.querySelectorAll("ol li").length, 3);
		await click(/^Back to list/);
		await click(/^CARD 11/);
		await page.user.click(page.screen.getByText(/Test this case/));
		await click(/Use Files upload/);
		await click(/Disconnect at/);
		await click(/Definitely v1/);
		await click(/Check destination/);
		page.screen.getByText(/1 \/ 5/);
		await click(/Start over/);
		await click(/Use Files upload/);
		await click(/Send remaining/);
		await click(/Disconnect before/);
		await click(/Unknown until checked/);
		await click(/Check destination/);
		page.screen.getByText(/2 \/ 5/);
		const verify = () => page.screen.getByRole("button", { name: "I verified this" });
		assert.ok(verify().hasAttribute("disabled"));
		await click(/destination may be partial/);
		assert.ok(!verify().hasAttribute("disabled"));
		const root = document.querySelector("[data-roam-playground]")!;
		assert.ok(root.scrollWidth <= root.clientWidth + 1);
	},
);
