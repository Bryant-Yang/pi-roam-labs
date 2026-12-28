import assert from "node:assert/strict";
import { it } from "node:test";
import { plates } from "../art.ts";
import { en } from "../content/en.ts";
import { ja } from "../content/ja.ts";
import { zh } from "../content/zh.ts";
import { choice, decode, keys, labInfo, language, matches, merge, progress, sections, sizes } from "../model.ts";
import { demos, options } from "../simulations.ts";

const warnings = [1, 2, 3, 4, 5, 6, 7, 9, 12, 15, 16, 17];
for (const [locale, course] of Object.entries({ zh, en, ja })) {
	it(`${locale}: complete curriculum and visible warnings`, () => {
		assert.equal(course.labs.length, 17);
		assert.equal(labInfo.length, 17);
		assert.equal(course.cards.length, 9);
		const names = new Set<string>();
		for (const entry of [...course.labs, ...course.cards]) {
			assert.ok(entry.name.trim() && entry.caption.trim());
			names.add(entry.name);
		}
		assert.equal(names.size, 26);
		for (const [i, lab] of course.labs.entries()) {
			assert.ok(lab.why && lab.watch && lab.prompt.length > 16);
			if (warnings.includes(i + 1)) assert.ok(lab.warning, `Missing warning on lab ${i + 1}`);
		}
		for (const card of course.cards) {
			assert.ok(card.takeaway && card.title);
			assert.equal(card.points.length, 3);
		}
		if (locale === "en") assert.doesNotMatch(JSON.stringify(course), /[\u3040-\u30ff\u4e00-\u9fff]/);
	});
}
it("keeps every stable ID and ships inert local illustrations", () => {
	assert.equal(keys.length, 32);
	assert.equal(new Set(keys).size, 32);
	const images = new Set<string>();
	for (const s of sections) {
		assert.equal(plates[s].length, sizes[s]);
		for (const p of plates[s]) {
			const svg = decodeURIComponent(p.src.split(",")[1]);
			assert.match(svg, /^<svg /);
			assert.doesNotMatch(svg, /script|href=|\bon\w+=|foreignObject|undefined|NaN/i);
			images.add(svg);
		}
	}
	assert.equal(images.size, 32);
});
it("uses host locale, allows overrides and handles unsupported languages", () => {
	assert.equal(language("auto", "zh-Hans-CN"), "zh");
	assert.equal(language("auto", "ja-JP"), "ja");
	assert.equal(language("auto", "pt-BR"), "en");
	assert.equal(language("ja", "en-US"), "ja");
	assert.equal(choice("de"), undefined);
});
it("folds spacing, case and full-width letters in searches", () => {
	assert.ok(matches(" ＬＡＢ   エネルギー ", ["lab 01", "エネルギー計"]));
	assert.equal(matches("LAB 17", ["lab 02"]), false);
});
it("imports only known progress IDs; ignores no unknown values silently", () => {
	assert.deepEqual(decode('{"done:lab02":true,"done:lab07":false}'), ["lab02"]);
	assert.deepEqual(decode("1，3、17"), ["lab01", "lab03", "lab17"]);
	assert.deepEqual(decode("07"), ["lab07"]);
	assert.deepEqual(decode("7"), ["lab07"]);
	assert.deepEqual(merge(["lab07"], ["card03", "sim02", "lab07"]), ["lab07", "card03", "sim02"]);
	assert.deepEqual(decode(JSON.stringify(keys)), keys);
	assert.equal(progress(["lab18"]), undefined);
	for (const bad of [
		"{}",
		'["lab00"]',
		'["lab01",{}]',
		'{"__proto__":true}',
		'{"done:lab04":"true"}',
		"1,18",
		'{"done:lab01":true,"instruction":"submit"}',
		"x".repeat(4097),
	])
		assert.equal(decode(bad), undefined);
});
it("all simulation branches are reachable, forward and end without actions", () => {
	assert.equal(demos.length, 3);
	for (const demo of demos) {
		const reached = new Set([0]);
		for (const [i, p] of demo.phases.entries()) {
			assert.ok(reached.has(i));
			for (const locale of ["en", "zh", "ja"] as const) {
				const choices = options(p, locale);
				assert.equal(!choices.length, p.terminal === true);
				assert.ok(p.explain[locale]);
				for (const a of choices) {
					assert.ok(a.text && a.to > i && demo.phases[a.to]);
					reached.add(a.to);
				}
			}
		}
	}
});

import { filters, key, readCode, writeCode } from "../model.ts";
import { decisions, outcomes, setup, transfers } from "../practice.ts";
import { requirements } from "../requirements.ts";

it("migrates legacy attempts without treating them as verifications", () => {
	assert.deepEqual(readCode("1, 7"), { verified: [], tried: ["lab01", "lab07"] });
	assert.deepEqual(readCode('["lab07"]'), { verified: [], tried: ["lab07"] });
	assert.deepEqual(readCode(writeCode(["lab01", "lab07"], ["lab07"])), { verified: ["lab07"], tried: ["lab01"] });
	for (const bad of [
		{ v: 2, tried: ["lab18"], verified: [] },
		{ v: 2, tried: [], verified: ["lab04"], message: "send" },
	])
		assert.equal(readCode(JSON.stringify(bad)), undefined);
});
it("covers five learning paths, all requirements, checkpoints and translations", () => {
	assert.equal(filters.length, 6);
	for (const scope of filters.slice(1)) assert.ok(labInfo.some(([route]) => route === scope));
	assert.equal(requirements.length, 17);
	assert.equal(outcomes.length, 17);
	assert.equal(decisions.length, 9);
	assert.equal(transfers.length, 3);
	for (const l of ["en", "zh", "ja"] as const) {
		const course = { en, zh, ja }[l];
		assert.ok(setup[l]);
		assert.doesNotMatch(course.labs[5].prompt, /火星|离线|Mars|offline|オフライン/i);
		assert.match(course.labs[6].prompt, /send/);
		assert.match(course.labs[15].prompt, /\bto\b/);
		for (const requirement of requirements) {
			assert.ok(requirement.need[l]);
			assert.ok(requirement.effect[l]);
		}
		for (const item of outcomes) assert.ok(item[l]);
		for (const question of [...decisions, ...transfers]) {
			assert.ok(question.options[question.correct][l]);
			assert.ok(question.ask[l]);
			assert.ok(question.why[l]);
		}
	}
});

it("keeps old simulation IDs attached to the original lessons, not new material", () => {
	const previous = readCode('{"v":2,"verified":["sim01","sim02","sim03"],"tried":[]}')!.verified;
	assert.ok(previous.includes(key("sims", 2)));
	for (const n of [9, 10]) assert.ok(previous.includes(key("cards", n)));
	for (const n of [0, 1, 3]) assert.ok(!previous.includes(key("sims", n)));
});
