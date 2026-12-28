import type { Locale } from "./model.ts";

const tri = (en: string, zh: string, ja: string) => ({ en, zh, ja });
const steps = {
	history: tri("Add history", "加入对话历史", "履歴を追加"),
	change: tri("Change working directory", "切换工作目录", "作業ディレクトリを変更"),
	tools: tri("Change tool declaration", "更改工具声明", "ツールの定義を変更"),
	positional: tri("Allow mid-chat updates", "允许中途更新系统消息", "会話途中の更新を許可"),
	collapse: tri("Require a leading prompt", "只允许开头有系统消息", "システム文は先頭のみ"),
	topLevel: tri("Send top-level list", "发送顶层工具列表", "トップレベルの一覧で送る"),
	inline: tri("Send inline update", "在对话中追加工具变更", "会話の途中に変更を追加"),
	start: tri("Start two tools", "启动两项工具", "ツールを2つ起動"),
	finishB: tri("Finish B", "让 B 完成", "B を完了させる"),
	errorB: tri("B returns an error", "让 B 返回错误", "B がエラーを返す"),
	finishA: tri("Finish A", "让 A 完成", "A を完了させる"),
	answer: tri("Finish answer", "完成回答", "回答を最後まで生成"),
	abort: tri("Stop the run", "停止运行", "実行を停止"),
	staged: tri("Use Files upload", "用「文件」上传", "「ファイル」でアップロード"),
	direct: tri("Overwrite directly", "对照：直接覆盖", "比較用：直接上書き"),
	cut: tri("Disconnect at 60%", "在 60% 时断线", "60% で切断"),
	sendRest: tri("Send remaining 40%", "发送剩余 40%", "残り 40% を送信"),
	loseReceipt: tri("Disconnect before receipt", "回执到达前断线", "応答が届く前に切断"),
	confirm: tri("Receive confirmation", "收到成功回执", "成功の応答を受信"),
	check: tri("Check destination", "重连核对目标文件", "再接続して宛先を確認"),
};

type Action = keyof typeof steps;
type Copy = ReturnType<typeof tri>;
type Row = [string, string];
export type Phase = {
	explain: Copy;
	rows: Row[];
	localized?: Record<Exclude<Locale, "en">, Row[]>;
	hits?: number[];
	prediction?: { ask: Copy; options: Copy[]; correct: number; why: Copy };
	moves: Partial<Record<Action, number>>;
	terminal?: true;
};
type Demo = { name: Copy; caption: Copy; phases: Phase[] };

export function options(phase: Phase, locale: Locale) {
	return (Object.keys(phase.moves) as Action[]).map((action) => ({
		text: steps[action][locale],
		to: phase.moves[action]!,
	}));
}

// Protocol literals and the cache tiles are the same in every language.
export function rows(phase: Phase, locale: Locale) {
	return locale === "en" ? phase.rows : (phase.localized?.[locale] ?? phase.rows);
}
function panel(...lines: [string | Copy, string | Copy][]) {
	const render = (locale: Locale): Row[] =>
		lines.map(([k, v]) => [typeof k === "string" ? k : k[locale], typeof v === "string" ? v : v[locale]]);
	return { rows: render("en"), localized: { zh: render("zh"), ja: render("ja") } };
}

// Compare each new request with its own previous request, never A against B.
const baseline = "S1234567";
function tracks(a: string, b: string): Row[] {
	return [
		["A", a],
		["B", b],
	];
}
function comparison(a: string, b: string) {
	const rows = tracks(a, b);
	const hits = rows.map(([, blocks]) => {
		let n = 0;
		while (n < baseline.length && blocks[n] === baseline[n]) n++;
		return n;
	});
	return { rows, hits, terminal: true, moves: {} } as const;
}

// pi-durable: planSystemEntry; pi-ai: positional system messages and tool changes.
const cache: Demo = {
	name: tri("Cache tracks", "缓存对照台", "キャッシュ比較"),
	caption: tri(
		"Which change breaks the prefix?",
		"切目录、改工具，哪种会打断前缀？",
		"どの変更で共通部分が途切れる？",
	),
	phases: [
		{
			explain: tri(
				"S stands for the opening system text and tool list. A rebuilds the opening on every change. B records just the changes in pi.system. What reaches the model depends on its provider.",
				"S 代表开头的系统文本和工具列表。A 每次都改写开头，B 用 pi.system 记录变更。模型实际收到的内容还取决于供应商支持哪种格式。",
				"S は先頭のシステム文とツール一覧です。A は変更のたびに先頭を書き換え、B は変更分を pi.system に記録します。モデルに届く形はプロバイダーによって変わります。",
			),
			rows: tracks("S", "S"),
			moves: { history: 1 },
		},
		{
			explain: tri(
				"This is the previous request. Tiles 1–7 are conversation history. Count matches from the left until the first difference. Tiles are examples, not tokens or measured cache hits.",
				"这是上次请求，1–7 代表对话历史。下次从左往右数，遇到第一个不同的格子就停。格子只是示意，不是 token，也不是实测缓存命中。",
				"これが前回のリクエストです。1〜7 は会話履歴。左から数えて、最初に違うマスで止めます。マスは説明用で、トークン数やキャッシュの実測値ではありません。",
			),
			rows: tracks(baseline, baseline),
			moves: { change: 2, tools: 3 },
		},
		{
			explain: tri(
				"Only the working directory changes, from /red to /blue. A edits the original system text. B records a directory update Δ. Try two ways a provider can handle it.",
				"只把工作目录从 /red 切到 /blue。A 改写原系统文本，B 记录一条目录变更 Δ。试试供应商处理这条变更的两种方式。",
				"作業ディレクトリだけを /red から /blue に変えます。A は元のシステム文を編集し、B は変更分 Δ を記録します。プロバイダーの扱い方を比べましょう。",
			),
			rows: tracks(baseline, baseline),
			prediction: {
				ask: tri(
					"If the model accepts system updates mid-chat, who can keep the eight opening tiles?",
					"如果模型支持在对话中途更新系统消息，谁能保留开头的 8 格？",
					"会話の途中にシステム文の更新を送れるモデルなら、先頭の8マスが残るのは？",
				),
				options: [
					tri("Both", "两者都能", "両方"),
					tri("Only B", "只有 B", "B だけ"),
					tri("Neither", "两者都不能", "どちらも残らない"),
				],
				correct: 1,
				why: tri(
					"A changes the first tile. B can put Δ after tile 7, but only if the model accepts the update there.",
					"A 从第一格就变了。只有当模型允许中途更新时，B 才能把 Δ 放在 7 之后。",
					"A は最初のマスが変わります。B が Δ を 7 の後ろに置けるのは、その位置での更新にモデルが対応している場合だけです。",
				),
			},
			moves: { positional: 4, collapse: 5 },
		},
		{
			explain: tri(
				"Keep /red. Change one existing tool’s definition instead. The model accepts system updates mid-chat, but its provider may handle tools separately.",
				"目录仍是 /red，这次只改一个已有工具的声明。模型支持中途更新系统消息，供应商却可能单独处理工具列表。",
				"/red のまま、既存ツールの定義を1つ変えます。会話途中のシステム文の更新に対応していても、ツールは別扱いかもしれません。",
			),
			rows: tracks(baseline, baseline),
			prediction: {
				ask: tri(
					"If the new tool list must go at the top, how many opening tiles can B keep?",
					"如果新的工具列表必须放在请求开头，B 能保留多少格连续前缀？",
					"新しいツール一覧を先頭に置く必要がある場合、B は先頭から何マスを維持できる？",
				),
				options: [
					tri("8 tiles", "8 格", "8マス"),
					tri("7 tiles", "7 格", "7マス"),
					tri("0 tiles", "0 格", "0マス"),
				],
				correct: 2,
				why: tri(
					"Our first tile includes that list. The seven unchanged history tiles come after the mismatch, so they do not count.",
					"本例把工具列表算在第一格。后面 7 格历史虽然一样，却在第一个差异之后，不算前缀。",
					"この例の先頭のマスには一覧も含まれます。履歴の7マスは変わらなくても、不一致の後なので数えません。",
				),
			},
			moves: { topLevel: 6, inline: 7 },
		},
		{
			explain: tri(
				"A starts with X (0 matches). B retains eight tiles by appending Δ. A matching prefix does not guarantee a cache hit. With Configure access, check reported cache reads in Session Info → Trace.",
				"A 以 X 开头，匹配 0 格。B 追加 Δ，保留 8 格。前缀相同不保证缓存命中。有配置权限时，可到「会话信息 → 跟踪」核对实际报告的缓存读取量。",
				"A は先頭が X になり一致は0マス。B は Δ を末尾に追加し8マスを維持します。一致してもキャッシュヒットの保証はありません。設定権限があれば「セッション情報 → トレース」で読み取り量を確認できます。",
			),
			...comparison("X1234567", `${baseline}Δ`),
		},
		{
			explain: tri(
				"B still recorded Δ, but the provider folds it into the leading system text X. Both rows now match each other, yet neither matches the old request from the start.",
				"B 仍然记录了 Δ，但发送时要把它合并到开头的系统文本 X。两行彼此相同，却都从第一格起就和上次不同。",
				"B は Δ を記録しましたが、送信時に先頭のシステム文 X に統合されます。2行は同じでも、どちらも前回とは最初のマスから違います。",
			),
			...comparison("X1234567", "X1234567"),
		},
		{
			explain: tri(
				"T includes the revised top-level list. Both prefixes break at tile one. Support for mid-chat system text alone does not protect a request from tool changes.",
				"T 含修改后的顶层工具列表。两行的前缀都在第一格断了。支持中途更新系统文本，不代表改工具也能保留前缀。",
				"T は変更後のトップレベルの一覧を含みます。両方とも最初のマスで不一致。システム文を途中で更新できても、ツール変更で先頭が変わることがあります。",
			),
			...comparison("T1234567", "T1234567"),
		},
		{
			explain: tri(
				"Here the provider also supports inline tool redefinitions (+). B keeps its initial list and all eight tiles. This is a format comparison, not a cache measurement.",
				"这次供应商还支持在对话中重新声明工具（+）。B 保留原列表，开头 8 格不变。这里比较的是请求格式，不是实测缓存。",
				"今回は会話中のツール再定義（+）にも対応しています。B は最初の一覧を保ち、8マスが一致します。これは送信形式の比較で、キャッシュの測定ではありません。",
			),
			...comparison("T1234567", `${baseline}+`),
		},
	],
};

// pi-durable: startToolRound / endToolRound. These rows are snapshots, not a live task list.
const first = tri("Generation 1", "第 1 次生成", "生成 1");
const next = tri("Generation 2", "第 2 次生成", "生成 2");
const run = tri("Run", "本次运行", "実行全体");
const count = tri("A · count", "A · 计数", "A · 集計");
const save = tri("B · save", "B · 保存", "B · 保存");
const running = tri("running", "running · 运行中", "running · 実行中");
const completed = tri("completed", "completed · 完成", "completed · 完了");
const aborted = tri("aborted", "aborted · 已中止", "aborted · 中止");
const idle = tri("idle", "idle · 空闲", "idle · 待機中");
const error = tri("error result", "返回错误", "エラーを返した");
function waitingFor(b: Copy) {
	return panel(
		[first, tri("waiting", "waiting · 等待中", "waiting · 待ち")],
		[tri("Wait policy", "等待策略", "待機条件"), "allSettled"],
		[count, running],
		[save, b],
	);
}
function stopped(b: Copy, explain: Copy): Phase {
	return {
		explain,
		...panel([count, aborted], [save, b], [first, aborted], [run, idle]),
		terminal: true,
		moves: {},
	};
}
const relay: Demo = {
	name: tri("Task relay", "任务接力赛", "タスクのリレー"),
	caption: tri(
		"Two tools finish. Is the answer ready?",
		"工具都跑完了，回答就好了吗？",
		"ツールが両方終われば、回答も完成？",
	),
	phases: [
		{
			explain: tri(
				"The model asks for two independent tools: A counts orders and B saves a draft. These are tool calls, not the final answer. Run them in parallel.",
				"模型请求调用两个互不依赖的工具：A 统计订单，B 保存草稿。现在拿到的是工具调用，还不是最终回答。让它们并行运行。",
				"モデルが独立した2つのツールを呼び出します。A は注文の集計、B は下書きの保存。まだ最終回答ではありません。並列で動かしましょう。",
			),
			...panel([first, tri("2 tool calls", "2 个工具调用", "ツール呼び出し × 2")]),
			moves: { start: 1 },
		},
		{
			explain: tri(
				"Generation 1 waits for both tools (allSettled). Its model call has ended, but the run has not. Let B return first, or stop while both tools are busy.",
				"第 1 次生成正在等两个工具都结束（allSettled）。这次模型调用已结束，整次运行还没结束。让 B 先返回，或者趁两个工具都在忙时停止。",
				"生成 1 は両方のツールの終了を待ちます（allSettled）。モデルの呼び出しが終わっても実行全体は続きます。B を先に返すか、両方の実行中に止めてみましょう。",
			),
			...waitingFor(running),
			moves: { finishB: 2, errorB: 3, abort: 8 },
		},
		{
			explain: tri(
				"B saved the draft. A is still counting. There is no stop request, reset or turn limit in the normal path.",
				"B 已保存草稿，A 还在统计。正常路径中没有停止请求、重置或轮次上限。",
				"B は下書きを保存しました。A は集計中です。通常の経路では停止要求、リセット、ターン数の上限はないものとします。",
			),
			...waitingFor(completed),
			prediction: {
				ask: tri(
					"If A finishes now, what comes next?",
					"如果 A 现在完成，接下来会怎样？",
					"ここで A が完了すると、次は？",
				),
				options: [
					tri("The run goes idle", "直接回到空闲", "すぐに待機状態に戻る"),
					tri("A new model generation", "开始下一次模型生成", "次のモデル生成が始まる"),
					tri("B runs again", "再次运行 B", "B を再実行する"),
				],
				correct: 1,
				why: tri(
					"The last tool ends the tool round. Its results normally go to the next model call in the same run, not straight to the user as an answer.",
					"最后一个工具结束，意味着这一轮工具调用结束。结果通常交给同一次运行里的下一次模型调用，不会直接变成给用户的回答。",
					"最後のツールが終わると、ツールのラウンドが終わります。結果は通常、同じ実行内で次のモデル呼び出しに渡され、そのまま最終回答になるわけではありません。",
				),
			},
			moves: { finishA: 4, abort: 9 },
		},
		{
			explain: tri(
				"B reports a save error. allSettled waits for every result, not every success. A keeps counting; the error does not cancel it.",
				"B 返回保存错误。allSettled 等的是全部有结果，不是全部成功。A 继续统计，不会因为 B 报错就被取消。",
				"B が保存エラーを返しました。allSettled が待つのは全件の終了で、全件の成功ではありません。A の集計は中止されずに続きます。",
			),
			...waitingFor(error),
			moves: { finishA: 5, abort: 10 },
		},
		{
			explain: tri(
				"A counted 12 orders. Generation 2 now has both results and is writing a reply. The run is still active.",
				"A 统计出 12 笔订单。第 2 次生成拿到两个结果，正在撰写回答。整次运行还没结束。",
				"A の集計は12件。生成 2 が両方の結果を受け取って回答を書いています。実行はまだ続いています。",
			),
			...panel([count, completed], [save, completed], [next, running]),
			moves: { answer: 6 },
		},
		{
			explain: tri(
				"A counted 12 orders. Generation 2 receives the count and the save error. The reply needs to distinguish them.",
				"A 统计出 12 笔订单。第 2 次生成收到了统计结果和保存错误，回答时要把这两件事分开说。",
				"集計は12件。生成 2 は件数と保存エラーの両方を受け取りました。回答では成功とエラーを区別する必要があります。",
			),
			...panel([count, completed], [save, error], [next, running]),
			moves: { answer: 7 },
		},
		{
			explain: tri(
				"“12 orders. Draft saved.” The model answered without calling another tool. With nothing queued, the conversation is now idle.",
				"“共 12 笔订单，草稿已保存。”模型给出了回答，没有再调用工具。此时没有排队的输入，对话才回到空闲。",
				"「注文は12件。下書きを保存しました。」追加のツール呼び出しはなく、回答が完成しました。次の入力もないので、ここで待機状態に戻ります。",
			),
			...panel([next, completed], [run, idle]),
			terminal: true,
			moves: {},
		},
		{
			explain: tri(
				"“12 orders. Saving the draft returned an error.” A finished reply is not proof that every tool succeeded. Check for the draft before trying again.",
				"“共 12 笔订单，保存草稿时报错。”回答完成，不等于工具全部成功。再试之前先检查草稿是否已经存在。",
				"「注文は12件。下書きの保存時にエラーが出ました。」回答が完成しても全ツールの成功を意味しません。再試行の前に下書きの有無を確認しましょう。",
			),
			...panel([save, error], [next, completed], [run, idle]),
			terminal: true,
			moves: {},
		},
		stopped(
			aborted,
			tri(
				"Here both tools stop before returning. Generation 1 ends after them, without another model call. Stopping does not undo external writes; check the draft.",
				"这次两个工具都在返回前中止，第 1 次生成随后中止，不再请求模型。停止不会撤销外部写入，记得检查草稿。",
				"今回は両方のツールが結果を返す前に中止され、続いて生成 1 が中止されました。次の生成はありません。外部への書き込みは元に戻らないので下書きを確認しましょう。",
			),
		),
		stopped(
			completed,
			tri(
				"A stops, then Generation 1 stops. No reply is generated. B had already saved the draft; stopping is not rollback.",
				"A 先中止，第 1 次生成随后中止，不再生成回答。B 已经保存的草稿仍在，停止不等于回滚。",
				"A の中止後に生成 1 が中止され、回答は生成されません。B が保存した下書きは残ります。停止しても保存は取り消されません。",
			),
		),
		stopped(
			error,
			tri(
				"A stops, then Generation 1 stops. B’s error remains, with no new model call to explain it. Check the draft before retrying.",
				"A 先中止，第 1 次生成随后中止。B 的错误还在，没有下一次模型调用来解释它。重试前先检查草稿。",
				"A の中止後に生成 1 が中止されます。B のエラーは残り、説明するための次の生成はありません。再試行前に下書きを確認してください。",
			),
		),
	],
};

// pi.files upload.ts: land() writes beside the target, flushes and renames before replying.
const target = tri("Destination", "目标文件", "宛先");
const temp = tri("Temp file", "临时文件", "一時ファイル");
const link = tri("Connection", "连接", "接続");
const lost = tri("Connection lost", "连接已断开", "接続が切れました");
const sent = tri("Sent", "已发送", "送信済み");
const receipt = tri("Receipt", "回执", "応答");
const missing = tri("None", "未收到", "未受信");
const partial = tri("v2 · first 60%", "v2 · 仅前 60%", "v2 · 先頭の60%のみ");
const knownOld = tri("Definitely v1", "确定是 v1", "確実に v1");
const knownNew = tri("Definitely v2", "确定是完整的 v2", "確実に完全な v2");
const versionOptions = [knownOld, knownNew, tri("Unknown until checked", "暂时无法判断", "確認するまで不明")];
const askVersion = tri(
	"Before reconnecting, what can the client conclude about the destination?",
	"重连之前，客户端能确定目标文件是哪一版吗？",
	"再接続する前に、クライアントから宛先について何が分かる？",
);
function disconnected(amount: string) {
	return panel([link, lost], [sent, amount], [receipt, missing]);
}
const upload: Demo = {
	name: tri("Remote transfer", "远程传输线", "リモート転送"),
	caption: tri(
		"Files over SSH: cut the link and check what landed",
		"通过 SSH 上传，断线后哪一版还在？",
		"SSH 経由のアップロード。切断後に残るのは？",
	),
	phases: [
		{
			explain: tri(
				"Replace v1 with v2 on an SSH host. You have write access and no one else is editing. Compare a Pi Roam Files upload with a hypothetical writer that truncates and overwrites the target directly.",
				"在 SSH 主机上把 v1 换成 v2。假设你有写入权限，也没有别人同时修改。对比 Pi Roam「文件」上传和一种假想做法：先清空目标，再直接写入。",
				"SSH ホストで v1 を v2 に置き換えます。書き込み権限があり、他の人は編集中ではありません。Pi Roam の「ファイル」でのアップロードと、宛先を空にして直接書く仮想の例を比べます。",
			),
			...panel([link, "SSH"], [target, "v1"], [sent, "v2 · 0%"]),
			moves: { staged: 1, direct: 2 },
		},
		{
			explain: tri(
				"Files writes to a temporary file in the same folder. Only 60% of v2 has been sent. The remote host has written those bytes. Pull the plug here or send the rest.",
				"「文件」先写入同目录的临时文件。目前只发出 v2 的 60%，远端已写入这部分。现在拔网线，还是发完剩下的内容？",
				"「ファイル」は同じフォルダーの一時ファイルに書き込みます。v2 の60%だけを送信し、リモート側がその分を書き込みました。ここで切断しますか？ 残りも送りますか？",
			),
			...panel([sent, "60%"], [temp, "v2 · 60%"], [target, "v1"]),
			moves: { cut: 3, sendRest: 4 },
		},
		{
			explain: tri(
				"This comparison writer emptied the target and wrote the first 60% there, with no backup. This is not the Files upload path.",
				"对照组先清空目标，再把前 60% 写进原文件，没有备份。这不是「文件」的上传方式。",
				"比較用の例では宛先を空にして、最初の60%を直接書き込みました。バックアップはありません。「ファイル」のアップロードとは異なります。",
			),
			...panel([sent, "60%"], [temp, "—"], [target, "v2 · 60%"]),
			moves: { cut: 5, sendRest: 6 },
		},
		{
			explain: tri(
				"The Files upload broke. You know the final 40% never left the client. No success receipt arrived.",
				"「文件」上传中断。你知道最后 40% 还没从客户端发出，也没收到成功回执。",
				"「ファイル」での転送が中断しました。残り40%はクライアントから未送信で、成功の応答もありません。",
			),
			...disconnected("60%"),
			prediction: {
				ask: askVersion,
				options: versionOptions,
				correct: 0,
				why: tri(
					"Files can replace the destination only after receiving the whole file and flushing it. With bytes still unsent, rename cannot have happened.",
					"「文件」必须收齐内容并刷新临时文件，才能用 rename 替换目标。还有内容未发出，替换就不可能发生。",
					"「ファイル」は全データを受信し、一時ファイルをフラッシュしてから rename で置き換えます。未送信の部分があるので、置き換えはまだ起きていません。",
				),
			},
			moves: { check: 9 },
		},
		{
			explain: tri(
				"The client has sent the last byte. The progress bar measures bytes sent, not what happened at the destination. Wait for a reply or interrupt the connection.",
				"客户端已发出最后一个字节。进度条显示的是发送量，不是目标文件的状态。等回执，还是现在断线？",
				"クライアントが最後のバイトを送信しました。進捗は送信量で、宛先の状態ではありません。応答を待ちますか？ ここで切断しますか？",
			),
			...panel([sent, "100%"], [receipt, tri("Pending", "等待中", "応答待ち")], [target, "?"]),
			moves: { loseReceipt: 7, confirm: 8 },
		},
		{
			explain: tri(
				"The direct writer stopped after 60% was written. Nothing else writes to this path.",
				"直接写入的对照组在写完 60% 后中断。没有其他程序改写这个路径。",
				"直接書き込む例では60%を書いた時点で停止しました。このパスに他の書き込みはありません。",
			),
			...disconnected("60%"),
			prediction: {
				ask: tri("What will you find at the original path?", "原路径下会看到什么？", "元のパスに残るのは？"),
				options: [knownOld, partial, knownNew],
				correct: 1,
				why: tri(
					"The writer truncated v1 before writing any of v2. Disconnecting stops further writes but does not restore the old bytes.",
					"写入 v2 之前就已清空 v1。断线能打断后续写入，却不会恢复旧内容。",
					"v2 を書く前に v1 を空にしています。切断で書き込みが止まっても元の内容は戻りません。",
				),
			},
			moves: { check: 10 },
		},
		{
			explain: tri(
				"All direct writes succeeded. The final file is complete, but a reader at 60% could have seen a partial file. Replay with Files and compare that moment.",
				"直接写入全部成功，最终文件完整。但在 60% 时打开它，可能读到残缺内容。重来一次，换「文件」上传，对比同一时刻。",
				"直接書き込みはすべて成功し、最終的なファイルは完全です。ただし60%の時点で読むと不完全でした。「ファイル」でも同じ時点を比べましょう。",
			),
			...panel([sent, "100%"], [temp, "—"], [target, "v2"]),
			terminal: true,
			moves: {},
		},
		{
			explain: tri(
				"The Files upload lost its connection. This time the client sent 100% but received no success receipt. The server timeline is still hidden.",
				"「文件」上传时连接断开。这次客户端已发出 100%，仍没收到成功回执。暂时看不到服务端发生了什么。",
				"「ファイル」での転送中に切断されました。今回は100%送信済みですが、成功の応答はありません。サーバー側の経過はまだ見えません。",
			),
			...disconnected("100%"),
			prediction: {
				ask: askVersion,
				options: versionOptions,
				correct: 2,
				why: tri(
					"The link could fail before replacement or after it but before the reply arrives. The client sees the same loss either way. Reconnect and compare the contents before retrying.",
					"替换前断线和替换后丢回执，客户端看起来一样。先重连核对文件内容，再决定是否重传。",
					"置き換え前の切断でも、置き換え後に応答だけ失われても、クライアントからは同じに見えます。再送の前に再接続して内容を照合しましょう。",
				),
			},
			moves: { check: 11 },
		},
		{
			explain: tri(
				"Files received all bytes, flushed the temporary file and renamed it over v1. The client received a success response. Compare that evidence with a 100% progress bar alone.",
				"「文件」收齐数据、刷新临时文件，再用 rename 替换 v1。客户端收到了成功回执。想想这比进度条走到 100% 多了哪条证据。",
				"「ファイル」は全データを受信し、一時ファイルをフラッシュしてから rename で v1 を置き換えました。今回は100%の表示に加えて、成功の応答も届いています。",
			),
			...panel([sent, "100%"], [target, "v2"], [receipt, "HTTP 200"]),
			terminal: true,
			moves: {},
		},
		{
			explain: tri(
				"The server never reached rename. The destination still contains v1. Files tries to remove the unfinished temporary file, but an unreachable host may leave it behind.",
				"服务端没走到 rename，目标文件仍是 v1。「文件」会尝试删除未写完的临时文件，但如果主机失联，临时文件可能残留。",
				"サーバーは rename に到達せず、宛先は v1 のままです。「ファイル」は未完成の一時ファイルの削除を試みますが、ホストに接続できなければ残ることがあります。",
			),
			...panel(["rename", tri("Not reached", "未执行", "未実行")], [target, "v1"]),
			terminal: true,
			moves: {},
		},
		{
			explain: tri(
				"The original path holds only part of v2. The difference at 60% was where the bytes went, not the SSH connection. Try Files with the same interruption.",
				"原路径下只有残缺的 v2。同样在 60% 断线，区别在于字节写到了哪里，不在 SSH 本身。换「文件」上传再试一次。",
				"元のパスには v2 の一部しかありません。同じ60%での切断でも、違いは SSH ではなく書き込み先です。「ファイル」でも試しましょう。",
			),
			...panel([temp, "—"], [target, partial]),
			terminal: true,
			moves: {},
		},
		{
			explain: tri(
				"Server timeline: it flushed the complete file and replaced v1, then the link failed before the reply arrived. On reconnect the contents match v2. No need to upload again.",
				"服务端时间线：完整文件已刷新，v1 已被替换，随后在回执送达前断线。重连核对内容，与 v2 一致，不必重传。",
				"サーバー側では、全データをフラッシュして v1 を置き換えた後、応答が届く前に切断されました。再接続して照合すると v2 と一致。再送は不要です。",
			),
			...panel(["rename", completed], [receipt, missing], [target, "v2"]),
			terminal: true,
			moves: {},
		},
	],
};

export const demos: Demo[] = [cache, relay, upload];
