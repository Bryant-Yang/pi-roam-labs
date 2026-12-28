// Only the full host exercises the real sidebar, drawer, session tabs and navigation history.
import assert from "node:assert/strict";
import { cp, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { it } from "node:test";
import { fileURLToPath } from "node:url";
import { BACKGROUND_CONTEXT as context } from "@earendil-works/pi-roam/v1";
import { makeWorkspace, Things } from "@earendil-works/pi-roam/v1/server";
import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import {
	DESKTOP,
	ids,
	type OpenedPage,
	openPage,
	person,
	TEST_MODEL_PROVIDER,
	targetPath,
	testModelProvider,
	thingsStore,
} from "@earendil-works/pi-roam/v1/testing";
import { app, playground } from "../plugin.ts";

const root = fileURLToPath(new URL("../", import.meta.url));
const tile = `[data-home-tiles] [data-app-tile="${playground.id("tile")}"]`;
const lab = '[data-roam-playground] [data-lesson="lab01"]';
const title = "Pi Roam Labs";
const receipt = "Roam Labs smoke test receipt.";

async function scriptedSessions({ server, as: by }: OpenedPage) {
	const { pi } = await thingsStore(server.host, context);
	const provider = await testModelProvider(server, { workspace: pi, by, script: [receipt] }, context);
	const create = async (name: string) => {
		const { workspace } = await server.host.root(
			async (ctx) =>
				makeWorkspace(
					await ctx.get(Things, {}),
					SessionWorkspace,
					{
						workspace: pi,
						name,
						by: { kind: "person", person: by.person },
						input: { model: { provider, model: ids.model("faux-1"), thinking: "off" }, location: null },
					},
					ctx,
				),
			context,
		);
		return {
			path: targetPath([pi, workspace], { kind: "workspace", workspace }),
			row: `[data-coding-row="${workspace}"]`,
		};
	};
	return [await create("Test session"), await create("Other session")] as const;
}

it("opens all four entries, toggles only Roam Labs, isolates sessions and confirms delivery on a clean Pi", async (t) => {
	// Stage sources without the dev dependency tree: its Pi Roam shadows the host's built-in contracts.
	const dir = await mkdtemp(join(tmpdir(), "pi-roam-labs-entry-"));
	let page: OpenedPage | undefined;
	t.after(async () => {
		try {
			await page?.close(context);
		} finally {
			await rm(dir, { recursive: true, force: true });
		}
	});
	await cp(root, dir, {
		recursive: true,
		filter: (path) => !["test", "node_modules", ".git"].includes(basename(path)),
	});
	page = await openPage(
		{
			plugins: [dir, TEST_MODEL_PROVIDER],
			viewport: DESKTOP,
			ownServer: "First navigation on a clean Pi with only a scripted provider",
			as: async (server, ctx) => {
				const { pi } = await thingsStore(server.host, ctx);
				return person(server, { name: "Test Reader", in: [pi] }, ctx);
			},
		},
		context,
	);
	const [first, second] = await scriptedSessions(page);
	const { browser } = page;
	const visible = (selector: string) =>
		browser.wait(
			`document.querySelector(${JSON.stringify(selector)})?.checkVisibility({ visibilityProperty: true, opacityProperty: true })`,
		);
	const checkApp = async () => {
		await visible('[data-roam-playground] [data-lesson="memory"]');
		assert.equal(await browser.evaluate("location.pathname + location.search"), `/?app=${app}`);
	};
	await browser.call("Emulation.setUserAgentOverride", {
		userAgent: await browser.evaluate("navigator.userAgent"),
		acceptLanguage: "en-US",
	});
	await page.open("/");
	await visible("[data-home-tiles]");
	assert.deepEqual(page.server.errors, []);
	await visible(tile);
	assert.equal(await browser.text(tile), title);
	await browser.click(tile);
	await checkApp();

	await browser.back();
	await visible(tile);
	// Open the host's command menu with Cmd+K on macOS or Ctrl+K elsewhere.
	const modifiers = await browser.evaluate("navigator.platform.includes('Mac') ? 4 : 2");
	for (const type of ["keyDown", "keyUp"])
		await browser.call("Input.dispatchKeyEvent", {
			type,
			key: "k",
			code: "KeyK",
			windowsVirtualKeyCode: 75,
			modifiers,
		});
	await browser.click('[data-command-row="Switch app…"]');
	await visible('[data-command-row="Coding"]');
	const choice = `[data-command-row="${title}"]`;
	assert.equal(await browser.text(`${choice} [data-command-label]`), title);
	await visible(choice);
	await browser.click(choice);
	await checkApp();

	const rail = "[data-playground-rail]";
	const on = `${rail}[aria-pressed="true"]`;
	const off = `${rail}[data-playground-rail="open"][aria-pressed="false"]`;
	const previewButton = `${rail}[data-playground-rail="preview"][aria-pressed="false"]`;
	const start = "/?app=pi.coding.app";
	const memory = '[data-lesson="memory"]';
	const panel = "[data-roam-playground]";
	const closePreview = "[data-labs-dismiss]";
	const noPanel = () => browser.wait('!document.querySelector("[data-roam-playground]")');
	const checkPreview = async () => {
		await visible(memory);
		assert.equal(await browser.evaluate("location.pathname + location.search"), start);
		await visible("[data-coding-start]");
		await visible(closePreview);
		await browser.wait(`document.querySelector('${panel}').getBoundingClientRect().right <= innerWidth + 1`);
		const box = await browser.box(panel);
		assert.ok(box.x > 12 && box.width > 250);
	};
	await page.open(start);
	await visible(previewButton);
	await visible("[data-coding-start]");
	await browser.click(rail);
	await checkPreview();
	await visible(on);
	assert.ok((await browser.box(panel)).x >= (await browser.evaluate<number>("innerWidth")) / 2);
	await browser.click(memory);
	await browser.click(rail);
	await noPanel();
	await visible(previewButton);
	await browser.click(rail);
	await visible('[data-detail="memory"]');
	await browser.click(closePreview);
	await noPanel();
	await visible(previewButton);
	// Navigating the left rail never leaves the drawer covering a real session.
	await browser.click(rail);
	await visible('[data-detail="memory"]');
	await browser.click(first.row);
	await noPanel();
	await visible(off);
	assert.equal(await browser.text(rail), "Roam Labs");
	await browser.click(rail);
	await visible(on);
	await visible(memory);
	await visible("[data-composer-field]");
	const chat = await browser.box("[data-composer-field]");
	assert.ok(chat.width > 0 && chat.x + chat.width <= (await browser.box(panel)).x + 1);
	assert.equal(await browser.evaluate("location.pathname"), `${first.path}/-/~side/${playground.id("guide")}`);
	await visible(`[data-coding-rail-actions] [data-command-menu-button] + ${rail}`);

	const seat = '[aria-label="Search seat"][aria-pressed="true"]';
	const searchSeat = async () => {
		await browser.click(memory);
		await browser.click('[data-mode="handoff"]');
		await browser.click('[aria-label="Search seat"]');
		await visible(seat);
	};
	await searchSeat();
	// The panel, not the surrounding split, must own its scrolling.
	const scroll = 'document.querySelector("[data-roam-playground]")';
	const distance = await browser.evaluate<number>(
		`(async()=>{const el=${scroll};el.scrollTop=113;await new Promise(requestAnimationFrame);return el.scrollTop})()`,
	);
	assert.ok(distance > 0);
	const collapse = async () => {
		await visible(on);
		await browser.click(rail);
		await visible(off);
		await browser.wait('!document.querySelector("[data-roam-playground]")');
	};
	await collapse();
	// The same tab can move to another session and back without losing the first draft.
	const move = async (row: string, path: string) => {
		await browser.click(row);
		await browser.wait(`location.pathname === ${JSON.stringify(path)}`);
		await visible(off);
		await visible("[data-composer-field]");
	};
	await move(second.row, second.path);
	await browser.click(rail);
	await visible(memory);
	await browser.click('[data-lesson="builder"]');
	await visible('[data-detail="builder"]');
	await collapse();
	await move(first.row, first.path);
	await browser.evaluate('document.querySelector("[data-playground-rail]").focus()');
	for (const type of ["keyDown", "keyUp"])
		await browser.call("Input.dispatchKeyEvent", {
			type,
			key: "Enter",
			code: "Enter",
			windowsVirtualKeyCode: 13,
			text: type === "keyDown" ? "\r" : "",
		});
	await visible(on);
	await visible(seat);
	assert.equal(await browser.evaluate(`${scroll}.scrollTop`), distance);
	// Preserve a neighbouring tool while raising and dismissing our own tab.
	await browser.click("[data-coding-add]");
	await browser.click('[data-coding-add-menu][data-open] [data-coding-add-item="pi.debug.session-info"]');
	const other = '[data-coding-view="side:pi.debug.session-info"]';
	await visible(other);
	await visible(off);
	await browser.click(rail);
	await visible(on);
	await visible(seat);
	await collapse();
	await visible(other);
	await browser.click("[data-coding-add]");
	const add = `[data-coding-add-menu][data-open] [data-coding-add-item="${playground.id("guide")}"]`;
	await visible(add);
	assert.equal(await browser.text(add), title);
	await browser.click(add);
	await visible(seat);
	await visible(on);
	await browser.click("[data-roam-playground] header button");
	await browser.click('[data-tab="labs"]');
	await visible(lab);
	await browser.click(lab);
	await visible("[data-roam-playground] [data-try]");
	const preview = await browser.text('[data-detail="lab01"] pre');
	assert.ok(preview.length > 0);
	await browser.click("[data-roam-playground] [data-try]");
	await visible("[data-roam-playground] [data-send]");
	const sent = `Array.from(document.querySelectorAll('[data-transcript-user="own"] p'), p => p.textContent)`;
	assert.deepEqual(await browser.evaluate(sent), []);
	await collapse();
	await browser.click(rail);
	await visible('[data-detail="lab01"] [data-try]');
	assert.equal(await browser.evaluate('!!document.querySelector("[data-send]")'), false);
	await browser.click("[data-try]");
	await visible("[data-send]");
	assert.deepEqual(await browser.evaluate(sent), []);
	await browser.click("[data-roam-playground] [data-send]");
	const answer = '[data-transcript-answer="final"] [data-transcript-markdown]';
	await visible(answer);
	assert.equal(await browser.text(answer), receipt);
	assert.deepEqual(await browser.evaluate(sent), [preview]);
	// Submission alone cannot earn a check. Deliberate verification crosses views and page loads.
	const mark = '[data-detail="lab01"] [data-verify]';
	await visible(`${mark}[aria-pressed="false"]`);
	await browser.click(mark);
	await visible(`${mark}[aria-pressed="true"]`);
	await page.open(`/?app=${app}`);
	await checkApp();
	await browser.click('[data-tab="labs"]');
	await visible(`${lab}[aria-label*="Verified"]`);
	// A direct link raises the same tab. Reload loses a visit, not recorded progress.
	await page.open(`${second.path}/-/~side/${playground.id("guide")}`);
	await visible(on);
	await visible(lab);
	await visible(`${lab}[aria-label*="Verified"]`);
	await collapse();
	// Crossing the breakpoint must not render drawer controls in a desktop tree.
	await browser.size({ width: 390, height: 844, phone: true });
	await visible('[data-coding-app="phone"]');
	await page.open(second.path);
	const drawer = async () => {
		await visible("[data-coding-rail-open]");
		await browser.click("[data-coding-rail-open]");
		await visible("[data-coding-drawer] [data-playground-rail]");
		await browser.wait(`document.querySelector('[data-coding-drawer]')?.getBoundingClientRect().x >= -0.5`);
	};
	const hide = async () => {
		await browser.wait(
			`!document.querySelector('[data-coding-drawer]') && !document.querySelector('[data-coding-drawer-kept]')?.checkVisibility({visibilityProperty:true})`,
		);
	};
	const tapRail = async () => {
		const point = await browser.evaluate<{ x: number; y: number }>(
			`(()=>{const r=document.querySelector('[data-coding-drawer] [data-playground-rail]').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()`,
		);
		await browser.call("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [point] });
		await browser.call("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
		await hide();
	};
	await drawer();
	await visible(off);
	await tapRail();
	await visible(memory);
	await searchSeat();
	await drawer();
	await visible(on);
	await tapRail();
	await visible("[data-coding-strip-form]");
	await visible("[data-composer-field]");
	await browser.wait(`location.pathname === ${JSON.stringify(second.path)}`);
	await browser.wait('!document.querySelector("[data-roam-playground]")');
	await drawer();
	await visible(off);
	await tapRail();
	await visible(seat);
	await page.open(start);
	await drawer();
	await visible(previewButton);
	await tapRail();
	await checkPreview();
	await browser.back();
	await noPanel();
	await visible("[data-coding-start]");
	await hide();
	await browser.leave();
	assert.deepEqual(browser.errors, []);
	assert.deepEqual(page.server.errors, []);
});
