import assert from "node:assert/strict";
import { it } from "node:test";
import { componentPage } from "@earendil-works/pi-roam/v1/testing/component";
import { Guide } from "../web.tsx";

it("starts with four core studios and links each to a real lab without sending", { timeout: 20000 }, async () => {
	const page = await componentPage({ language: "en" });
	await page.setViewport({ width: 355, height: 780, phone: true });
	page.render(<Guide />);
	await page.loaded();
	const root = document.querySelector("[data-roam-playground]")!;
	const verify = () => page.screen.getByRole("button", { name: "I verified this" });
	const fit = () => assert.ok(root.scrollWidth <= root.clientWidth + 1, `${root.scrollWidth} > ${root.clientWidth}`);
	const press = async (name: string | RegExp) => {
		const el = page.screen.getByRole("button", { name });
		await page.user.click(el);
		fit();
	};
	const flip = async (name: string) => {
		await page.user.click(page.screen.getByRole("checkbox", { name }));
		fit();
	};
	const enter = async (n: number) => {
		await press(new RegExp(`^SIM 0${n}`));
		assert.ok(verify().hasAttribute("disabled"));
	};
	const finish = async () => {
		assert.ok(!verify().hasAttribute("disabled"));
		await press("I verified this");
		await press("Back to list");
	};
	assert.equal(page.screen.getAllByRole("button", { name: /^SIM / }).length, 4);
	assert.equal(page.screen.queryByText(/Remote transfer/), null);
	await enter(1);
	await press("Handoff");
	await press("Search seat");
	await press(/Read original/);
	await press(/Search here for Friday/);
	await finish();
	await enter(2);
	await press("Spawn both");
	await press("Stop fresh");
	await press("Send B8 to fork");
	await press("Route B8");
	await flip("Same agent network");
	await flip("Open Crew inbox");
	await press("Send to Crew");
	await press("Reply to Tower");
	await press("Try a new case");
	await press(/Put the date in the task/);
	await finish();
	await enter(3);
	const cost = () => document.querySelector("[data-cost]")?.textContent;
	assert.equal(cost(), "80 / 80");
	await flip("Allow inline system updates");
	assert.equal(cost(), "26 / 90");
	await flip("Cache available");
	assert.equal(cost(), "90 / 90");
	await press(/Any new sentence/);
	assert.ok(verify().hasAttribute("disabled"));
	await press(/The cache may have expired/);
	await finish();
	await enter(4);
	await press("Code mode");
	await press("Team rule");
	await press("Viewer");
	await press("Run review");
	await press(/Check the agent’s role/);
	await finish();
	assert.ok(page.screen.getByText("4 / 4"));
	await press(/^SIM 02/);
	await press(/^LAB 06/);
	assert.ok(document.querySelector('[data-detail="lab06"]'));
	assert.equal(document.querySelector("[data-try]"), null);
});

for (const language of ["zh-Hans", "ja", "en"]) {
	it(
		`${language}: all four simulations fit a narrow session pane and never use its submit capability`,
		{ timeout: 15000 },
		async () => {
			const page = await componentPage({ language, colorScheme: language === "ja" ? "dark" : "light" });
			await page.setViewport({ width: 260, height: 760, phone: true });
			const sent: string[] = [];
			page.render(
				<Guide
					inSession
					submit={async (x) => {
						sent.push(x);
						return true;
					}}
				/>,
			);
			await page.loaded();
			const root = document.querySelector<HTMLElement>("[data-roam-playground]")!;
			const fit = (where: string) =>
				assert.ok(root.scrollWidth <= root.clientWidth + 1, `${where} ${root.scrollWidth} > ${root.clientWidth}`);
			const click = async (selector: string) => {
				const el = root.querySelector<HTMLElement>(selector);
				assert.ok(el, selector);
				await page.user.click(el);
			};
			await click('[data-tab="sims"]');
			fit("home");
			for (const id of ["memory", "team", "sim01", "builder"]) {
				await click(`[data-lesson="${id}"]`);
				fit(id);
				assert.ok(root.querySelector("[data-verify]:disabled"));
				assert.equal(root.querySelector("[data-try],[data-send]"), null);
				await click("header button");
			}
			assert.deepEqual(sent, []);
		},
	);
}

it(
	"restores the v0.2 checklist on the correct tiles and keeps new simulations unchecked",
	{ timeout: 12000 },
	async () => {
		const page = await componentPage({ language: "en" });
		page.render(<Guide />);
		await page.loaded();
		const push = (name: RegExp) => page.user.click(page.screen.getByRole("button", { name }));
		await push(/^Guide$/);
		const input = page.screen.getByPlaceholderText(/Paste a progress/);
		const code = JSON.stringify({ v: 2, tried: [], verified: ["sim01", "sim02", "sim03"] });
		await page.user.type(input, code);
		await push(/^Merge progress/);
		page.screen.getByText("Progress merged.");
		await push(/^Back to list/);
		page.screen.getByText("1 / 4");
		const marks = () =>
			Array.from(
				document.querySelectorAll('[data-lesson][aria-label$="Verified"]'),
				(el) => el.getAttribute("aria-label")?.split(" · ")[0],
			);
		assert.deepEqual(marks(), ["SIM 03"]);
		await push(/^Field notes/);
		assert.deepEqual(marks(), ["CARD 10", "CARD 11"]);
		await push(/^CARD 01/);
		await push(/^Show reasoning/);
		assert.ok(page.screen.getByRole("button", { name: "I verified this" }).hasAttribute("disabled"));
		await page.user.keyboard("{Escape}");
		assert.equal(document.activeElement?.getAttribute("data-lesson"), "card01");
	},
);
