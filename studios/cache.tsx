import { Walkthrough } from "../challenges.tsx";
import ui from "../playground.module.css";
import type { Question } from "../practice.ts";
import { More, useDraft } from "../resume.tsx";
import { Choice, type StudioProps, say } from "../studio.tsx";
import css from "./cache.module.css";
import { edits, previous, simulate } from "./cache-model.ts";
export const meta = {
	name: say("缓存成本实验室", "Cache cost lab", "キャッシュ費用ラボ"),
	caption: say(
		"只改一处，为什么有时要重算整段？",
		"Change one block. What needs to be processed again?",
		"1か所の変更で、どこまで再計算する？",
	),
	terms: say(
		"工作目录 提示词 工具声明 前缀 增量 缓存读取 计费 成本",
		"directory tools context prefix cache reads prompt price cost",
		"作業ディレクトリ ツール定義 プロンプト 接頭部 料金 読み取り",
	),
};
const transfer: Question = {
	ask: say(
		"连续两次分析同一份报告，开头完全相同，为什么第二次仍可能全价计入？",
		"Two requests start with the same report. Why might the second still cost full price?",
		"同じレポートで始まる2回のリクエスト。2回目も通常料金になる理由は？",
	),
	options: [
		say(
			"追加一句话就会让整个前缀失效",
			"Any new sentence invalidates the prefix",
			"末尾に1文足すと先頭の一致も無効になるから",
		),
		say(
			"缓存可能过期，或相同部分还不够长",
			"The cache may have expired or the prefix may be too short",
			"キャッシュが期限切れか、一致部分が短すぎるから",
		),
	],
	correct: 1,
	why: say(
		"相同前缀只说明哪些部分有机会复用。实际是否命中，要看请求记录中的缓存读取量。",
		"A matching prefix shows eligibility, not a hit. Check cache reads on the actual request.",
		"先頭の一致は再利用の候補にすぎません。実際のリクエストでキャッシュ読み取り量を確認します。",
	),
};
const labels = {
	cwd: say("切换目录", "Change directory", "作業場所を変更"),
	tools: say("改工具声明", "Edit a tool", "ツール定義を変更"),
	history: say("改中间一格", "Edit block 3", "途中の3を変更"),
	tail: say("追加消息", "Add a message", "メッセージを追加"),
};
const explanation = {
	cwd: say(
		"这里把目录写在系统段 S。若模型只接受开头的系统消息，改动会从第一格开始。",
		"Here the directory lives in system block S. If the model only accepts a leading system prompt, that first block changes.",
		"ここでは作業場所がシステム文 S にあります。先頭のシステム文しか使えないモデルでは1マス目から変わります。",
	),
	tools: say(
		"示例把工具列表 T 放在第二格。即使允许中途更新系统消息，改工具也可能重写顶层列表。",
		"In this example the tool list T comes second. A tool edit can change the top-level list even when inline system messages are supported.",
		"この例では2マス目がツール一覧 T。途中でシステム文を追加できても、ツール定義は先頭の一覧に反映されることがあります。",
	),
	history: say(
		"第 3 条消息变成了 X。后面的 4、5、6 虽然没变，但已不属于连续相同的前缀。",
		"Message 3 becomes X. Blocks 4–6 are unchanged, but they no longer belong to the matching prefix.",
		"メッセージ3が X に変化。4〜6 は同じでも、先頭からの連続一致には含まれません。",
	),
	tail: say(
		"新消息 Δ 排在历史末尾，前八格仍是复用候选。",
		"A new message Δ comes last. Eight blocks remain eligible for reuse.",
		"新しいメッセージ Δ は末尾。先頭8マスは再利用候補です。",
	),
};
export function Cache({ locale: l, t, unlock }: StudioProps) {
	const [edit, setEdit] = useDraft("edit", "cwd");
	const [inline, setInline] = useDraft("inline", false);
	const [warm, setWarm] = useDraft("warm", true);
	const [pick, setPick] = useDraft("cacheAnswer", undefined);
	const [seen, setSeen] = useDraft("changed", false);
	const result = simulate(edit, inline, warm);
	const canChoose = edit === "cwd" || edit === "tools";
	function track(line: string, now: boolean) {
		return (
			<div className={css.track}>
				{[...line].map((v, i) => (
					<span
						key={line.slice(0, i + 1)}
						data-hit={now && i < result.read}
						data-edit={now && (v === "X" || v === "Δ")}
					>
						{v}
					</span>
				))}
			</div>
		);
	}
	return (
		<>
			<div className={ui.board}>
				<div className={css.selectors}>
					{edits.map((x) => (
						<button
							type="button"
							key={x}
							aria-pressed={edit === x}
							onClick={() => {
								if (edit === x) return;
								setEdit(x);
								setInline(false);
								setSeen(true);
							}}
						>
							{labels[x][l]}
						</button>
					))}
				</div>
				<div className={css.ribbon}>
					<span>{say("上次", "Before", "前回")[l]}</span>
					{track(previous, false)}
					<span>{say("本次", "Now", "今回")[l]}</span>
					{track(result.updated, true)}
				</div>
				<div className={css.legend}>
					{
						say(
							"S 系统提示 · T 工具列表 · 1–6 历史消息 · 下划线为模拟读取",
							"S system · T tools · 1–6 history · underlined blocks simulate reads",
							"S システム文 · T ツール · 1〜6 履歴 · 下線は再利用",
						)[l]
					}
				</div>
				<div className={css.switches}>
					{canChoose && (
						<label>
							<input
								type="checkbox"
								checked={inline}
								onChange={() => {
									setInline(!inline);
									setSeen(true);
								}}
							/>
							{edit === "cwd"
								? say("支持中途更新系统消息", "Allow inline system updates", "途中でシステム文を追加")[l]
								: say("假设工具也能追加更新", "Assume tools can update inline", "ツールも途中で更新できる想定")[
										l
									]}
						</label>
					)}
					<label>
						<input
							type="checkbox"
							checked={warm}
							onChange={() => {
								setWarm(!warm);
								setSeen(true);
							}}
						/>
						{say("缓存可用", "Cache available", "キャッシュあり")[l]}
					</label>
				</div>
				<div className={css.receipt} aria-live="polite">
					<span>
						{say("相同前缀", "Prefix", "一致")[l]}
						<b>{result.prefix} / 8</b>
					</span>
					<span>
						{say("模拟读取", "Read", "再利用")[l]}
						<b>{result.read}</b>
					</span>
					<span>
						{say("点数 / 无缓存", "Points / cold", "点数 / 再利用なし")[l]}
						<b data-cost="">
							{result.points} / {result.full}
						</b>
					</span>
				</div>
				<p className={css.legend}>
					{result.fresh} × 10 + {result.read} × 2 = {result.points} ·{" "}
					{
						say(
							"每格新算 10 点，读取 2 点。方格不代表实际 token 数，点数不是真实价格。",
							"10 per new block, 2 per read. Blocks are not tokens. Input points are not prices.",
							"新規は10点、再利用は2点。実際のトークン数や料金ではありません。",
						)[l]
					}
				</p>
				<p>
					{canChoose && inline
						? say(
								"本例允许把变化 Δ 追加在末尾，不重写开头。",
								"Here the change Δ can go at the end, leaving the opening intact.",
								"この例では変更 Δ を末尾に追加でき、先頭は変わりません。",
							)[l]
						: explanation[edit][l]}{" "}
					{!warm &&
						result.prefix > 0 &&
						say(
							"前缀没变，但没有可读的缓存，全部按新输入算。",
							"The prefix still matches, but nothing is cached. All blocks count as new.",
							"先頭が同じでもキャッシュがないので、全て新規扱いです。",
						)[l]}
				</p>
			</div>
			{seen ? (
				<div className={ui.board}>
					<strong>{t("transfer")}</strong>
					<Choice
						q={transfer}
						locale={l}
						t={t}
						selected={pick}
						onAnswer={(n) => {
							setPick(n);
							if (n === transfer.correct) unlock();
						}}
					/>
				</div>
			) : (
				<p className={ui.muted}>
					{
						say(
							"试着打开「支持中途更新」，再关掉缓存。看同一份输入要花多少点。",
							"Try inline updates, then turn the cache off. Compare the cost of the same input.",
							"途中更新を有効にしてからキャッシュをオフにし、同じ入力の点数を比較してください。",
						)[l]
					}
				</p>
			)}
			<More
				className={css.more}
				title={
					say(
						"进阶：逐步比较两种请求",
						"Advanced: compare requests step by step",
						"応用：2つのリクエストを順に比較",
					)[l]
				}
			>
				<Walkthrough index={0} locale={l} t={t} unlock={unlock} />
			</More>
			<p className={ui.muted}>
				{
					say(
						"实测请看「会话信息 → 跟踪」。模型、最短前缀、有效期和写入费都会影响实际读数，并非每格都能单独命中。",
						"Check Session Info → Trace for real data. Model support, minimum length, expiration and write charges vary. The blocks are a teaching aid.",
						"実測はセッション情報のトレースで確認します。モデル、最小長、期限、書き込み料金で結果は変わります。マスは説明用です。",
					)[l]
				}
			</p>
		</>
	);
}
