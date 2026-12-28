import ui from "../playground.module.css";
import type { Question } from "../practice.ts";
import { useDraft } from "../resume.tsx";
import { Choice, type StudioProps, say } from "../studio.tsx";
import css from "./builder.module.css";
import { initialReview, type ReviewSetup, review } from "./builder-model.ts";

export const meta = {
	name: say("Agent OS 搭建实验室", "Agent OS Builder", "Agent OS 構築ラボ"),
	caption: say(
		"让 Agent 审阅发布计划，却不能改动原文。",
		"Build a reviewer that can flag a launch risk but can’t edit the plan.",
		"公開計画を変更する権限を与えずに、エージェントにレビューを任せよう。",
	),
	terms: say(
		"工作区 模型提供商 插件 工具 指令 审阅 角色 只读 最小权限",
		"workspace model provider plugin tools instructions review roles read only least privilege",
		"ワークスペース モデル プロバイダー プラグイン ツール 指示 レビュー ロール 読み取り専用 最小権限",
	),
};

const modules = [
	{
		key: "provider",
		name: say("模型提供商", "Model provider", "モデル提供元"),
		on: say("会话有可用模型", "Model available", "モデルあり"),
		off: say("无可用模型", "No model", "モデルなし"),
	},
	{
		key: "markdown",
		name: say("Markdown 插件", "Markdown plugin", "Markdown プラグイン"),
		on: say("提供文档工具", "Document tools", "文書ツールあり"),
		off: say("无文档工具", "No document tools", "文書ツールなし"),
	},
	{
		key: "codeMode",
		name: say("代码模式", "Code mode", "コードモード"),
		on: say("工具入口已开", "Tool access on", "ツール経路あり"),
		off: say("工具入口已关", "Tool access off", "ツール経路なし"),
	},
	{
		key: "rule",
		name: say("团队规则", "Team rule", "チームの指示"),
		on: say("彩排至少 30 分钟，只报告", "Rehearse ≥ 30 min. Report only.", "リハーサルは30分以上。報告のみ"),
		off: say("未提供审阅标准", "No review criteria", "基準なし"),
	},
] as const;

const roles = {
	none: say("无权限", "None", "なし"),
	viewer: say("查看者", "Viewer", "閲覧者"),
	participant: say("参与者", "Participant", "参加者"),
};

const feedback = {
	provider: say(
		"会话没有可用模型，审阅无法开始。",
		"The session has no model to start the review.",
		"セッションに使えるモデルがなく、レビューを開始できません。",
	),
	markdown: say(
		"缺少 Markdown 插件。代码模式本身不提供文档工具。",
		"Code mode can’t supply the missing Markdown plugin’s tools.",
		"Markdown プラグインがないと、コードモードだけでは文書ツールを使えません。",
	),
	codeMode: say(
		"文档工具要通过代码模式调用。提高文档权限也打不开这条路。",
		"Document tools run through Code mode. A higher role won’t open that route.",
		"文書ツールはコードモード経由で使います。ロールを上げてもこの経路は開きません。",
	),
	role: say(
		"工具可用，但 Agent 没有这份文档的读取权限。",
		"The tools are available, but the agent lacks Read on this plan.",
		"ツールは使えても、この計画を読む権限がありません。",
	),
	noRule: say(
		"能读到时间，但计划里没写彩排至少要多久。补上团队指令再判断。",
		"The plan gives times, not the minimum rehearsal length. Add the team rule to judge the gap.",
		"計画から時刻は読めますが、必要なリハーサル時間は不明です。チームの指示を追加しましょう。",
	),
	excess: say(
		"这次没改原文，但参与者仍能写入。「只报告」是指令，不会收回写权限。",
		"No edits this time, but a Participant can still write. “Report only” guides the agent; it doesn’t revoke Write.",
		"今回は変更なし。でも参加者は書き込めます。「報告のみ」という指示で書き込み権限は消えません。",
	),
	ready: say(
		"审阅完成。查看者能读取计划、指出时间缺口，但不能改动计划。",
		"Review complete. A Viewer can read the plan and flag the gap without permission to edit it.",
		"レビュー完了。閲覧者は計画を読んで時間不足を指摘できますが、計画の変更はできません。",
	),
};

const transfer: Question = {
	ask: say(
		"换了一份 Markdown 草稿，能读但不能改。现在只批准修改这份草稿，先做什么？",
		"The agent can read a new Markdown draft, but edits are denied. Only this draft is approved for changes. What first?",
		"新しい Markdown 草稿は読めても編集は拒否されます。この草稿だけ編集が承認されたら、まず何をしますか？",
	),
	options: [
		say("删掉「只报告」指令", "Remove “report only” from the instructions", "「報告のみ」の指示を削除する"),
		say(
			"检查 Agent 在新文档上的角色",
			"Check the agent’s role on the new document",
			"新しい文書でエージェントのロールを確認する",
		),
		say("提高整个工作区的权限", "Raise access across the workspace", "ワークスペース全体の権限を上げる"),
	],
	correct: 1,
	why: say(
		"指令不能授权。Markdown 文档从参与者起可写，先核对这份文档的权限，别扩大到整个工作区。",
		"Instructions can’t grant Write. Markdown documents allow writing from Participant up. Check that draft, not the whole workspace.",
		"指示では権限を付与できません。Markdown 文書は参加者以上で書き込めるので、対象の草稿だけ権限を確認します。",
	),
};

export function Builder({ locale, t, unlock }: StudioProps) {
	const [setup, setSetup] = useDraft("setup", initialReview);
	const [ran, setRan] = useDraft("ran", false);
	const [selected, setSelected] = useDraft("builderAnswer", undefined);
	const { read, write, outcome, minutes, shortfall } = review(setup);
	const update = (change: Partial<ReviewSetup>) => {
		setSetup((previous) => ({ ...previous, ...change }));
		setRan(false);
		setSelected(undefined);
	};
	return (
		<div className={ui.board}>
			<div className={css.lab}>
				<b>
					{
						say(
							"按团队规则审阅发布计划。让 Agent 能读，但不能改。",
							"Check the launch plan against the team rule. Give the agent read access, not write access.",
							"チームの指示に沿って公開計画をレビュー。エージェントには読み取りだけを許可しましょう。",
						)[locale]
					}
				</b>
				<div className={css.modules}>
					{modules.map(({ key, name, on, off }) => (
						<button
							type="button"
							key={key}
							aria-label={name[locale]}
							aria-description={(setup[key] ? on : off)[locale]}
							aria-pressed={setup[key]}
							onClick={() => update({ [key]: !setup[key] })}
						>
							<svg
								aria-hidden="true"
								width="26"
								height="18"
								viewBox="0 0 26 18"
								stroke="currentColor"
								strokeWidth="2"
								fill="none"
							>
								<path d={setup[key] ? "M1 12H6M8 12H18M20 12H25" : "M1 12H6M7 11L17 3M20 12H25"} />
								<circle cx="6" cy="12" r="2" />
								<circle cx="20" cy="12" r="2" />
							</svg>
							<span>{name[locale]}</span>
							<small>{(setup[key] ? on : off)[locale]}</small>
						</button>
					))}
				</div>
				<fieldset className={css.permissions}>
					<legend>
						{
							say("Agent 在这份计划上的角色", "Agent’s role on this plan", "この計画でのエージェントのロール")[
								locale
							]
						}
					</legend>
					<div>
						{(["none", "viewer", "participant"] as const).map((role) => (
							<button
								type="button"
								key={role}
								aria-pressed={setup.role === role}
								onClick={() => {
									if (role !== setup.role) update({ role });
								}}
							>
								{roles[role][locale]}
							</button>
						))}
					</div>
				</fieldset>
				<div className={css.routes} aria-live="polite" aria-atomic="true">
					{(
						[
							["read", read],
							["edit / write", write],
						] as const
					).map(([tool, allowed]) => (
						<div key={tool} data-active={allowed}>
							<code>{tool}</code>
							<span aria-hidden="true" />
							<b>{(allowed ? say("可用", "Open", "利用可") : say("受阻", "Blocked", "不可"))[locale]}</b>
						</div>
					))}
				</div>
				<div className={css.controls}>
					<button type="button" className={ui.primary} onClick={() => setRan(true)}>
						{say("模拟审阅", "Run review", "レビューを試す")[locale]}
					</button>
					<button type="button" className={ui.quiet} onClick={() => update(initialReview)}>
						{t("restart")}
					</button>
				</div>
				<div aria-live="polite" aria-atomic="true">
					{ran && (
						<div className={css.finding} data-ready={outcome === "ready"}>
							{minutes !== undefined && (
								<div className={css.timeline}>
									<div>
										<b>08:45</b> {say("开始彩排", "Rehearsal", "リハーサル")[locale]}
									</div>
									<div>
										<b>09:00</b> {say("发布", "Launch", "公開")[locale]}
									</div>
									<span aria-hidden="true" />
									<span aria-hidden="true" data-gap={shortfall !== undefined} />
									<strong>
										{say(`彩排 ${minutes} 分钟`, `${minutes} min booked`, `${minutes}分確保`)[locale]}
									</strong>
									{shortfall !== undefined && (
										<strong>
											{say(`还差 ${shortfall} 分钟`, `${shortfall} min short`, `${shortfall}分不足`)[locale]}
										</strong>
									)}
								</div>
							)}
							{feedback[outcome][locale]}
						</div>
					)}
				</div>
				<small className={ui.muted}>
					{
						say(
							"开关和结果是示意，不是实际设置或安全沙箱。这里只演示通过工具读取文档，提示中没有正文。",
							"Illustrative switches and outcomes, not real settings or a security sandbox. The plan is read via tools, not supplied in the prompt.",
							"スイッチと結果は説明用で、実際の設定や安全な隔離環境ではありません。計画の本文はプロンプトになく、ツールで読みます。",
						)[locale]
					}
				</small>
			</div>
			{ran && outcome === "ready" && (
				<Choice
					q={transfer}
					locale={locale}
					t={t}
					selected={selected}
					onAnswer={(n) => {
						if (selected === transfer.correct) return;
						setSelected(n);
						if (n === transfer.correct) unlock();
					}}
				/>
			)}
		</div>
	);
}
