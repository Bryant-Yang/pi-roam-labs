import { useRef } from "react";
import ui from "../playground.module.css";
import type { Question } from "../practice.ts";
import { useDraft } from "../resume.tsx";
import { Choice, type StudioProps, say } from "../studio.tsx";
import css from "./memory.module.css";
import { clues, initial, preview, recovered, source } from "./memory-model.ts";

export const meta = {
	name: say("Agent 记忆实验室", "Agent memory lab", "エージェント記憶ラボ"),
	caption: say(
		"会话交接或压缩后，Pi 还记得你的座位吗？",
		"Which ticket details survive a handoff or compaction?",
		"引き継ぎや圧縮で、チケットのどの情報が残る？",
	),
	terms: say(
		"上下文 历史 原文 搜索 摘要 交接 压缩 Handoff",
		"context history transcript search read summary handoff compaction",
		"コンテキスト 履歴 原文 検索 要約 引き継ぎ 圧縮 Handoff",
	),
};

const modes = {
	before: say("原对话", "Before", "元の会話"),
	handoff: say("交接", "Handoff", "引き継ぎ"),
	compact: say("压缩", "Compaction", "圧縮"),
};
const origin = {
	original: say("原消息", "Original", "元の発言"),
	note: say("交接便签", "Note", "メモ"),
	summary: say("摘要", "Summary", "要約"),
	missing: say("缺失", "Missing", "なし"),
	snippet: say("片段", "Snippet", "抜粋"),
	quote: say("已核对", "Checked", "照合済み"),
};
const ticket = {
	hall: {
		name: say("大厅", "Hall", "ホール"),
		value: "A2",
		fragment: say("…大厅 A2…", "…hall A2…", "…ホール A2…"),
		message: say("音乐会在大厅 A2 举行。", "The concert is in hall A2.", "公演会場はホール A2 です。"),
	},
	seat: {
		name: say("座位", "Seat", "座席"),
		value: "F8",
		fragment: say("座位 F6…", "Seat F6…", "座席 F6…"),
		message: say(
			"座位 F6 写错了。请印 F8。",
			"Seat F6 was a typo. Print F8 instead.",
			"座席 F6 は誤記です。F8 と印刷してください。",
		),
	},
	time: {
		name: say("时间", "Time", "時刻"),
		value: "19:30",
		fragment: say("…时间是 19:30…", "…time is 19:30…", "…時刻は 19:30…"),
		message: say(
			"开场时间是 19:30，别迟到。",
			"Start time is 19:30. Be on time.",
			"開演時刻は 19:30 です。遅れずに来てください。",
		),
	},
};
const transfer: Question = {
	ask: say(
		"交接便签只写了「周五交付」。要核对客户原话中的时区，怎么办？",
		"A handoff note says “due Friday.” How can Pi check the exact time zone the client gave?",
		"引き継ぎメモには「金曜納品」とだけあります。顧客が指定したタイムゾーンを確認するには？",
	),
	options: [
		say(
			"新开对话，搜索旧对话里的「周五」",
			"Search for Friday from a new conversation",
			"新しい会話から前の会話の「金曜」を検索する",
		),
		say(
			"在原对话搜索「周五」，再读客户原话",
			"Search here for Friday, then read the client’s message",
			"同じ会話で「金曜」を検索し、顧客の発言を読む",
		),
		say("再压缩一次，让摘要补全时区", "Compact again to fill in the time zone", "もう一度圧縮して要約に補ってもらう"),
	],
	correct: 1,
	why: say(
		"交接没有删除原文。上下文工具只查本对话；片段可能不全，压缩也不会自动找回遗漏。",
		"A handoff leaves the transcript intact. Context tools search only this conversation. A snippet can omit details, and compaction won’t fetch them.",
		"引き継いでも履歴は残ります。コンテキストツールの検索対象は同じ会話だけ。抜粋は不完全なことがあり、圧縮しても原文は戻りません。",
	),
};

export function Memory({ locale, t, unlock }: StudioProps) {
	const [state, setState] = useDraft("ticket", initial);
	const send = (move: Parameters<typeof preview>[1]) => setState((prev) => preview(prev, move));
	const finding = useRef<HTMLDivElement>(null);
	const [answer, setAnswer] = useDraft("memoryAnswer", undefined);
	const { mode, keep, query, snippets, quotes } = state;
	const done = recovered(state);
	const before = mode === "before";
	const id = query && `#${clues.indexOf(query) + 1}`;
	const read = query && quotes.includes(query);
	const label = (zh: string, en: string, ja: string) => say(zh, en, ja)[locale];
	return (
		<div className={`${ui.board} ${css.lab}`}>
			<div className={css.head}>
				<b>{label("找回一条票面信息", "Recover a ticket detail", "チケットの情報を一つ取り戻そう")}</b>
				<button
					type="button"
					className={ui.quiet}
					onClick={() => {
						send("reset");
						setAnswer(undefined);
					}}
				>
					{t("restart")}
				</button>
			</div>
			<div className={css.modes}>
				{(["before", "handoff", "compact"] as const).map((key) => (
					<button
						type="button"
						key={key}
						data-mode={key}
						aria-pressed={mode === key}
						onClick={() => send({ mode: key })}
					>
						{modes[key][locale]}
					</button>
				))}
			</div>
			<div className={css.hint} aria-live="polite">
				{before
					? label(
							"同一段对话，两种变化。试试交接或压缩，看看 Pi 还能看到什么。",
							"Try either change on the same chat. What can Pi still see?",
							"同じ会話で引き継ぎと圧縮を試そう。Pi に何が見える？",
						)
					: mode === "compact"
						? label(
								"这个例子把早期消息压成摘要，最近那条开场时间的消息保留原文。",
								"Here, a summary replaces older messages. The latest message about start time stays intact.",
								"この例では古い発言が要約され、直近の時刻の発言はそのまま残ります。",
							)
						: label(
								"应用户要求，Pi 在同一对话中从便签重新开始。试着换一条写进便签：",
								"At your request, Pi starts fresh in this chat with a note. Pick a detail for this sample note:",
								"依頼を受けた Pi は同じ会話でメモから再開します。この例でメモに残す情報を選ぼう。",
							)}
			</div>
			{mode === "handoff" && (
				<div className={css.keys}>
					{clues.map((key) => (
						<button key={key} type="button" aria-pressed={keep === key} onClick={() => send({ keep: key })}>
							{ticket[key].name[locale]}
						</button>
					))}
				</div>
			)}
			<div className={css.heading}>
				{label(
					"当前上下文 · Pi 眼前的线索",
					"Active context · what Pi sees",
					"現在のコンテキスト · Pi に見える情報",
				)}
			</div>
			<div className={css.strip} aria-live="polite">
				{clues.map((key) => {
					const kind = source(state, key);
					const fact = ticket[key];
					return (
						<div className={css.stub} key={key} data-kind={kind}>
							<span>{fact.name[locale]}</span>
							<b>
								{kind === "missing"
									? "—"
									: kind === "snippet"
										? `${key === "seat" ? "F6" : fact.value}?`
										: fact.value}
							</b>
							<span>{origin[kind][locale]}</span>
						</div>
					);
				})}
			</div>
			<div className={css.strip} aria-hidden="true">
				{clues.map((key) => (
					<svg
						key={key}
						aria-hidden="true"
						className={css.wire}
						data-kind={source(state, key)}
						viewBox="0 0 24 26"
						fill="none"
						stroke="currentColor"
						strokeWidth="1.7"
					>
						<path d={source(state, key) === "missing" ? "M12 25V12" : "M12 25V4m-5 5 5-5 5 5"} />
					</svg>
				))}
			</div>
			<div className={css.strip}>
				{clues.map((key, i) => {
					const fact = ticket[key];
					const name = fact.name[locale];
					const entry = (
						<>
							<span>
								#{i + 1} · {name}
							</span>
							<b>{key === "seat" ? "F6 → F8" : fact.value}</b>
						</>
					);
					return before ? (
						<div key={key} className={css.record}>
							{entry}
						</div>
					) : (
						<button
							key={key}
							type="button"
							className={css.record}
							aria-pressed={query === key}
							aria-label={label(`搜索${name}`, `Search ${name.toLowerCase()}`, `${name}を検索`)}
							onClick={() => send({ search: key })}
						>
							{entry}
							<svg
								aria-hidden="true"
								width="15"
								height="15"
								viewBox="0 0 20 20"
								fill="none"
								stroke="currentColor"
								strokeWidth="2"
							>
								<circle cx="8" cy="8" r="6" />
								<path d="M12 12L18 18" />
							</svg>
						</button>
					);
				})}
			</div>
			<div className={css.heading}>
				{label("对话历史 · 三条原消息都在", "Transcript · all three messages remain", "会話履歴 · 3件とも残る")}
			</div>
			{!before && (
				<div ref={finding} tabIndex={-1} className={css.find} aria-live="polite">
					{!query ? (
						label(
							"点上方历史卡片搜索缺失的线索，再读原文。",
							"Select a transcript card to search for a missing detail, then read the original.",
							"上の履歴カードで欠けた情報を検索し、原文を読もう。",
						)
					) : !snippets.includes(query) ? (
						label(
							"0 条命中。默认只搜当前上下文之前的消息。时间就在眼前！换一条缺失的线索。",
							"No hits. Default search looks before the current context. The time is still in view! Try a missing detail.",
							"該当なし。既定の検索対象は現在のコンテキストより前の発言です。時刻は今も見えています。欠けた情報を探そう。",
						)
					) : (
						<>
							<div>
								<b>
									{id} ·{" "}
									{read
										? label("原文", "Original", "原文")
										: label("搜索片段（节选）", "Shortened search hit", "検索結果の一部")}
								</b>{" "}
								{read ? ticket[query].message[locale] : ticket[query].fragment[locale]}
							</div>
							{!read ? (
								<button
									type="button"
									className={ui.primary}
									onClick={() => {
										finding.current?.focus({ preventScroll: true });
										send("read");
									}}
								>
									{label("读原文", "Read original", "原文を読む")} {id}
								</button>
							) : (
								!done && (
									<div className={ui.muted}>
										{label(
											"这条本来就有。试试搜索缺失的线索。",
											"That detail was already in view. Search for a missing one.",
											"その情報は元から見えていました。欠けた情報を検索しよう。",
										)}
									</div>
								)
							)}
						</>
					)}
				</div>
			)}
			{(done || answer !== undefined) && (
				<Choice
					q={transfer}
					locale={locale}
					t={t}
					selected={answer}
					onAnswer={(n) => {
						if (answer === transfer.correct) return;
						setAnswer(n);
						if (n === transfer.correct) unlock();
					}}
				/>
			)}
		</div>
	);
}
