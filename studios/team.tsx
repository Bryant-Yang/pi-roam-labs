import { useLayoutEffect, useRef, useState } from "react";
import type { Locale } from "../model.ts";
import ui from "../playground.module.css";
import type { Question } from "../practice.ts";
import { useDraft } from "../resume.tsx";
import { Choice, type StudioProps, say } from "../studio.tsx";
import css from "./team.module.css";
import { contexts, correct, current, draft, initial, previous, route } from "./team-model.ts";

export const meta = {
	name: say("多 Agent 指挥中心", "Multi-agent control tower", "マルチエージェント管制塔"),
	caption: say(
		"登机口变了。让两位助手核对，再跨会话通知机组。",
		"A gate changed. Check two helpers’ drafts and alert the crew in another session.",
		"搭乗口が変更に。2 人の下書きを比べ、別セッションの乗務員に連絡しよう。",
	),
	terms: say(
		"子 Agent 并行 上下文 跨会话 收件箱 回信 停止 fresh fork spawn",
		"subagents concurrent context cross-session network inbox reply stop fresh fork spawn",
		"サブエージェント 並行 文脈 セッション間 ネットワーク 受信箱 返信 停止 fresh fork spawn",
	),
};

const transfer: Question = {
	ask: say(
		"本轮才改了发布日期。新助手要核对日期，再通知另一个可联系的会话。怎么分工？",
		"The release date changed this turn. A new helper must check it, then another reachable session needs the result. Who does what?",
		"今のターンで公開日が変わった。新しい助手に確認させ、連絡可能な別セッションに知らせるには？",
	),
	options: [
		say(
			"用 fork 自动带上新日期，主 Agent 转发",
			"Rely on fork for the new date; have the main agent relay it",
			"fork で新しい日付を引き継ぎ、メインが転送する",
		),
		say(
			"把新日期写进任务，让助手直接跨会话发送",
			"Include the date; have the helper message the other session directly",
			"タスクに日付を入れ、助手が別セッションに直接送る",
		),
		say(
			"把新日期写进任务，由主 Agent 转发核对结果",
			"Put the date in the task; have the main agent relay the result",
			"タスクに日付を入れ、メインが確認結果を転送する",
		),
	],
	correct: 2,
	why: say(
		"fork 的历史截止到本轮之前。任务里写明新日期，两种助手都能看到；跨会话工具只给主 Agent。",
		"A fork ends before this turn. Both helpers see an explicit date in the task. Only the main agent gets cross-session tools.",
		"fork の履歴は前のターンまで。タスクに書けばどちらにも届きます。別セッションへの通信ツールはメイン専用です。",
	),
};

type Station = { locale: Locale; next: () => void };

function Gates({ locale: l, next }: Station) {
	const [live, setLive] = useDraft("live", false);
	const [shift, setShift] = useDraft("shift", { taskGate: false, earlier: false });
	const nextAction = useRef<HTMLButtonElement>(null);
	const phase = !live ? "preview" : shift.stopped ? "report" : "stop";
	useLayoutEffect(() => {
		if (phase !== "preview") nextAction.current?.focus();
	}, [phase]);
	const survivor = shift.stopped === "fresh" ? "fork" : "fresh";
	const ready = draft(shift, survivor) === current;
	return (
		<>
			<div className={css.turns}>
				<span>
					{say("上一轮", "Previous turn", "前のターン")[l]} <b>{shift.earlier ? current : previous}</b>
				</span>
				<span aria-hidden="true">→</span>
				<span>
					{say("本轮", "This turn", "今のターン")[l]}{" "}
					<b>{shift.earlier ? say("不变", "No change", "変更なし")[l] : current}</b>
				</span>
			</div>
			<div className={css.task}>
				{
					say(
						"同一任务：保存登机口草稿，未知填 ?，再向塔台汇报。",
						"Same task: save a gate draft (? if unknown), then report to Tower.",
						"共通のタスク：搭乗口を下書きに保存し、不明なら ? と記入。次に管制塔へ報告。",
					)[l]
				}
			</div>
			<div className={css.controls}>
				<label className={css.switch}>
					<input
						type="checkbox"
						disabled={live}
						checked={shift.earlier}
						onChange={() => setShift({ ...shift, earlier: !shift.earlier })}
					/>
					{say("提前一轮改为 B8", "Move B8 one turn earlier", "B8 への変更を 1 ターン早める")[l]}
				</label>
				<label className={css.switch}>
					<input
						type="checkbox"
						disabled={live}
						checked={shift.taskGate}
						onChange={() => setShift({ ...shift, taskGate: !shift.taskGate })}
					/>
					{say("在任务中写明 B8", "Include B8 in the task", "タスクに B8 と明記")[l]}
				</label>
			</div>
			<svg className={css.split} viewBox="0 0 200 25" preserveAspectRatio="none" aria-hidden="true">
				{contexts.map((context, i) => (
					<path
						key={context}
						data-active={live && shift.stopped !== context}
						d={`M100 0 V10 H${i ? 151 : 49} V24 l-3 -5 m3 5 l3 -5`}
					/>
				))}
			</svg>
			<div className={css.pair}>
				{contexts.map((context) => {
					const gate = draft(shift, context);
					const stopped = shift.stopped === context;
					const status = !live
						? say("待启动", "Standby", "待機中")
						: stopped
							? say("已停止", "Stopped", "停止済み")
							: say("工作中", "Working", "作業中");
					return (
						<div className={css.slip} key={context} data-stopped={stopped}>
							<code>{context}</code>
							<span>
								{context === "fork"
									? say("任务＋此前对话", "Task + earlier chat", "タスク＋前回まで")[l]
									: say("只有任务", "Task only", "タスクのみ")[l]}
							</span>
							<b className={css.gate} data-current={gate === current}>
								{gate}
							</b>
							<span>
								{live
									? say("已保存", "Saved", "保存済み")[l]
									: say("预计草稿", "Draft forecast", "下書き予測")[l]}
							</span>
							<strong>{status[l]}</strong>
							{live && !shift.stopped && (
								<button
									type="button"
									ref={context === "fresh" ? nextAction : undefined}
									onClick={() => setShift({ ...shift, stopped: context })}
								>
									{say(`停止 ${context}`, `Stop ${context}`, `${context} を停止`)[l]}
								</button>
							)}
						</div>
					);
				})}
			</div>
			<div className={css.feedback} aria-live="polite">
				{!live
					? (shift.taskGate
							? say(
									"任务里有 B8，两位都能看到。试试去掉它。",
									"Both get B8 through the task. Try leaving it out.",
									"タスク経由なら両方に B8 が届きます。外して比べてみましょう。",
								)
							: say(
									"fork 只继承本轮之前的对话。切换变更时间，对比两份草稿。",
									"A fork inherits chat only up to the previous turn. Try adding the new gate to the task.",
									"fork が引き継ぐのは前のターンまで。新しい搭乗口をタスクに入れて比べましょう。",
								))[l]
					: !shift.stopped
						? say(
								"两位助手正在并行工作。只需一份报告，停掉一位。",
								"Both helpers are working in parallel. You need one report. Stop one helper.",
								"2 人が並行して作業中。報告は 1 件で十分なので、片方を止めましょう。",
							)[l]
						: say(
								"停止不会撤销已保存的草稿。另一位仍在工作。",
								"Stop leaves the saved draft intact. The other helper keeps working.",
								"停止しても保存済みの下書きは残り、もう一方は作業を続けます。",
							)[l]}
			</div>
			{!live ? (
				<button type="button" className={ui.primary} onClick={() => setLive(true)}>
					{say("同时启动", "Spawn both", "2 人を同時に起動")[l]}
				</button>
			) : (
				shift.stopped &&
				(ready ? (
					<button type="button" ref={nextAction} className={ui.primary} onClick={next}>
						{say("转交 B8", "Route B8", "B8 を取り次ぐ")[l]}
					</button>
				) : (
					<button type="button" ref={nextAction} className={ui.primary} onClick={() => setShift(correct(shift))}>
						{say(`给 ${survivor} 补发 B8`, `Send B8 to ${survivor}`, `${survivor} に B8 を送る`)[l]}
					</button>
				))
			)}
		</>
	);
}

const refusals = {
	network: say(
		"未送达：两个会话不在同一 Agent 网络。",
		"Not sent: the sessions are in different agent networks.",
		"未送信：エージェントのネットワークが異なります。",
	),
	inbox: say(
		"未送达：机组只收回信，不能主动联系。",
		"Not sent: Crew accepts replies only. You can’t start a conversation.",
		"未送信：乗務員は返信のみ受信。こちらからは連絡を始められません。",
	),
	answer: say(
		"读取被拒。回信资格不能用来读取塔台的回答。",
		"Read refused. A reply grant can’t read Tower’s answers.",
		"閲覧不可。返信の権利では管制塔の回答を読めません。",
	),
	stop: say(
		"停止被拒。回信资格不能用来停止塔台的工作。",
		"Stop refused. A reply grant can’t stop Tower’s work.",
		"停止不可。返信の権利では管制塔の作業を止められません。",
	),
	spent: say(
		"第二封被拒。塔台只收回信，这一次机会已用完。",
		"Second reply refused. Tower accepts replies only, and the grant is spent.",
		"2 通目は送れません。管制塔は返信のみ受信し、返信の権利は使用済みです。",
	),
};

function Radio({ locale: l, next }: Station) {
	const [state, setState] = useDraft("radio", initial);
	const act = (move: Parameters<typeof route>[1]) => setState((prev) => route(prev, move));
	const outbound = state.leg === "outbound";
	const done = state.leg === "spent";
	const clear = state.sameNetwork && state.open;
	const hint = state.denied
		? refusals[state.denied]
		: done
			? say(
					"塔台收到确认。试着再回一次。",
					"Tower got the confirmation. Try replying again.",
					"管制塔が確認を受信。もう一度返信してみましょう。",
				)
			: !outbound
				? say(
						"机组获准回信一次。试试读取或停止，或在回信前切换网络。",
						"Crew gets one reply. Try reading, stopping, or switching networks before replying.",
						"乗務員は 1 回返信できます。返信前に閲覧や停止、ネットワークの変更を試しましょう。",
					)
				: clear
					? say(
							"同一网络，且机组收件箱开放。可以发信。",
							"Same network and Crew’s inbox is open. Ready to send.",
							"同じネットワークで、乗務員の受信箱も開放中。送信できます。",
						)
					: say(
							"调整网络和机组收件箱，让 B8 送达。双方都没有对方会话的 Admin 权限。",
							"Set the network and Crew’s inbox to deliver B8. Neither side has Admin at the other session.",
							"ネットワークと乗務員の受信箱を調整して B8 を届けましょう。互いに相手の Admin 権限はありません。",
						);
	return (
		<>
			<div className={css.task}>
				{
					say(
						"助手已向塔台汇报 B8。只有主 Agent 能用跨会话工具。",
						"The helper reported B8 to Tower. Only main agents have cross-session tools.",
						"助手から管制塔へ B8 の報告が届きました。別セッションと通信できるのはメインだけです。",
					)[l]
				}
			</div>
			<div className={css.link}>
				<div>
					<strong>{say("塔台", "Tower", "管制塔")[l]}</strong>
					<span>{say("只收回信", "Replies only", "返信のみ")[l]}</span>
					<b>{done ? "B8 ✓" : "B8"}</b>
				</div>
				<div className={css.wire} data-clear={!outbound || clear}>
					<b>{outbound ? (clear ? "→" : "×") : done ? "←" : "⇠"}</b>
					{!outbound && (
						<span>
							{say("回信", "Reply", "返信")[l]} × {done ? 0 : 1}
						</span>
					)}
				</div>
				<div>
					<strong>{say("机组", "Crew", "乗務員")[l]}</strong>
					<span>
						{state.open ? say("开放", "Open", "開放")[l] : say("只收回信", "Replies only", "返信のみ")[l]}
					</span>
					<b>{outbound ? "—" : "B8"}</b>
				</div>
			</div>
			<div className={css.controls}>
				<label className={css.switch}>
					<input type="checkbox" checked={state.sameNetwork} onChange={() => act("sameNetwork")} />
					{say("同一 Agent 网络", "Same agent network", "同じエージェントネットワーク")[l]}
				</label>
				<label className={css.switch}>
					<input type="checkbox" checked={state.open} onChange={() => act("open")} />
					{say("开放机组收件箱", "Open Crew inbox", "乗務員の受信箱を開放")[l]}
				</label>
			</div>
			<div className={css.feedback} data-denied={!!state.denied} aria-live="polite">
				{hint[l]}
			</div>
			<div className={css.controls}>
				<button type="button" className={done ? undefined : ui.primary} onClick={() => act("send")}>
					{outbound
						? say("发给机组", "Send to Crew", "乗務員に送信")[l]
						: say("回复塔台", "Reply to Tower", "管制塔に返信")[l]}
				</button>
				{!outbound && (
					<>
						<button type="button" onClick={() => act("answer")}>
							{say("读取回答", "Read answers", "回答を読む")[l]}
						</button>
						<button type="button" onClick={() => act("stop")}>
							{say("停止塔台", "Stop Tower", "管制塔を停止")[l]}
						</button>
					</>
				)}
				{done && (
					<button className={ui.primary} type="button" onClick={next}>
						{say("换个任务", "Try a new case", "次の事例へ")[l]}
					</button>
				)}
			</div>
		</>
	);
}

const steps = [
	say("谁知道新登机口？", "Who knows the new gate?", "新しい搭乗口を知っているのは？"),
	say("通知机组，等回信", "Notify Crew and get a reply", "乗務員に知らせ、返信を受け取る"),
	say("换个任务", "A new case", "別の事例"),
];
export function Team({ locale, t, unlock }: StudioProps) {
	const [round, setRound] = useState(0);
	const [step, setStep] = useDraft("step", 0);
	const [selected, pick] = useDraft("teamAnswer", undefined);
	const title = useRef<HTMLHeadingElement>(null);
	const prior = useRef(step);
	useLayoutEffect(() => {
		if (prior.current !== step) title.current?.focus();
		prior.current = step;
	}, [step]);
	return (
		<div className={`${ui.board} ${css.console}`}>
			<header>
				<h3 ref={title} tabIndex={-1}>
					<span>{step + 1}/3</span> {steps[step][locale]}
				</h3>
				<button
					type="button"
					className={ui.quiet}
					onClick={() => {
						setStep(0);
						pick(undefined);
						if (step === 0) setRound((r) => r + 1);
					}}
				>
					{t("restart")}
				</button>
			</header>
			{step === 0 ? (
				<Gates key={round} locale={locale} next={() => setStep(1)} />
			) : step === 1 ? (
				<Radio locale={locale} next={() => setStep(2)} />
			) : (
				<Choice
					q={transfer}
					locale={locale}
					t={t}
					selected={selected}
					onAnswer={(n) => {
						if (selected === transfer.correct) return;
						pick(n);
						if (n === transfer.correct) unlock();
					}}
				/>
			)}
		</div>
	);
}
