import type { Locale } from "./model.ts";

const say = (zh: string, en: string, ja: string) => ({ zh, en, ja });
type Phrase = Record<Locale, string>;
export type Question = { ask: Phrase; options: readonly Phrase[]; correct: number; why: Phrase };
const item = (correct: 0 | 1, ask: Phrase, a: Phrase, b: Phrase, why: Phrase): Question => ({
	ask,
	options: [a, b],
	correct,
	why,
});
export const decisions: Question[] = [
	item(
		1,
		say(
			"付款请求刚发出，进程就断了。恢复后第一步？",
			"The process died just after a payment request. What first?",
			"決済要求の直後に停止。再開したらまず何をする？",
		),
		say("直接再发一遍", "Send it again", "もう一度送る"),
		say("先核对订单回执", "Check the order receipt", "注文の受領記録を確認"),
		say(
			"本地没收到结果，不代表外部没执行。重放记录无法替外部系统去重。",
			"Missing a local result does not mean the payment failed. Replaying history cannot deduplicate external effects.",
			"ローカルに結果がなくても外部の決済は済んでいるかもしれません。履歴の再生だけでは重複を防げません。",
		),
	),
	item(
		0,
		say(
			"每个新会话都要在「＋」菜单里看到同一工具，选哪个？",
			"You need an entry in every session’s + menu. Which fits?",
			"全セッションの「＋」に項目を追加するには？",
		),
		say("原生插件的侧栏入口", "A plugin side entry", "プラグインのサイド項目"),
		say("在一个会话建一个小组件", "One widget in one session", "ある会話で作るウィジェット"),
		say(
			"小组件是具体条目。插件可以注册通用的会话窗格，就像这里的「Pi Roam 实验室」。",
			"One widget is an item. A plugin registers a reusable pane, just like this guide.",
			"ウィジェットは個別の項目です。プラグインならこのラボのように共通のペインを登録できます。",
		),
	),
	item(
		1,
		say(
			"手机能打开 Pi 首页，却看不到同事的项目。先查什么？",
			"Home loads on your phone but a project is missing. Where to look first?",
			"スマホでホームは開くのにプロジェクトがない。何を確認する？",
		),
		say("重建网络隧道", "Rebuild the tunnel", "トンネルを作り直す"),
		say("登录身份和项目角色", "Account and project role", "ログイン先とロール"),
		say(
			"首页已能打开。先区分「能连到服务」与「被允许访问某个项目」。",
			"Reaching the service and having permission to see an item are separate checks.",
			"サービスに接続できることと個別の閲覧権限は別です。",
		),
	),
	item(
		1,
		say(
			"新标题最多 40 字，旧数据有 60 字。如何避免升级后打不开？",
			"New titles have a 40-character limit; old titles have 60. How do you keep them readable?",
			"新しいタイトルは40字まで。既存の60字も読めるようにするには？",
		),
		say("读取时拒绝超过 40 字", "Reject long titles on read", "読み取り時に拒否"),
		say("保存新输入时检查", "Check new input on write", "新しい入力を検証"),
		say(
			"写入规则可以变，读取旧数据要保持兼容；这与改变存储结构是两件事。",
			"Keep existing data readable. A new input rule is not necessarily a storage migration.",
			"既存データの読み取り互換性を保ちます。入力制限と保存形式の変更は別です。",
		),
	),
	item(
		0,
		say(
			"朋友只想玩你做的小游戏，要给他哪个邀请？",
			"A friend only wants to play your game. What should you invite them to?",
			"友人がゲームだけ遊びたい。何を共有する？",
		),
		say("游戏组件的查看者", "Viewer on the game widget", "ゲームの閲覧者"),
		say("整段会话的参与者", "Participant in the session", "会話全体の参加者"),
		say(
			"对 HTML 小组件，查看者可以在页面里玩，也可能改变共享状态。会话参与者还能指挥 Agent。",
			"Widget viewers can interact and may change shared state. Session participants can also instruct the agent.",
			"ウィジェットの閲覧者も操作でき、共有状態を変えられます。会話参加者はエージェントにも指示できます。",
		),
	),
	item(
		0,
		say(
			"浏览器标签关了，终端里跑的测试就停了吗？",
			"Does closing the browser tab stop a test running in the terminal?",
			"タブを閉じると端末のテストも止まる？",
		),
		say("不一定，回终端检查", "Not necessarily. Reopen it.", "端末を開き直して確認"),
		say("一定停了", "Yes, always", "必ず停止する"),
		say(
			"显示页面和托管进程不在同一层。想停止测试，要明确终止对应进程。",
			"The browser displays the terminal, not the process lifetime. Stop the intended process explicitly.",
			"表示の終了はプロセスの終了ではありません。対象を確認して停止します。",
		),
	),
	item(
		1,
		say(
			"三个人都投了票，有一人反对。「收齐」就等于「全票通过」吗？",
			"All three people voted. One opposed. Is a complete vote unanimous?",
			"3人全員が投票し、1人は反対。全員回答は全員賛成？",
		),
		say("是，人数已满", "Yes, everyone replied", "全員答えたのでそう"),
		say("不是，要看通过条件", "No, check the decision rule", "承認条件は別"),
		say(
			"收集何时结束与答案如何判定是两个问题。不能用已答人数推断赞成票数。",
			"A collection rule is not a count of approvals. Read the responses and the decision policy.",
			"回答がそろったかと、承認が成立したかは別の判定です。",
		),
	),
	item(
		0,
		say(
			"想定位一次慢调用，先收集哪组信息？",
			"Which evidence would you collect first for a slow call?",
			"遅い呼び出しの調査、最初に集める情報は？",
		),
		say("耗时和调用标识", "Duration and call ID", "所要時間と呼び出し ID"),
		say("整段私聊和所有参数", "Full chat and arguments", "会話全文と全引数"),
		say(
			"先缩小慢在哪一步，再判断是否需要更多数据。不要默认复制对话正文。",
			"Locate the slow step before collecting more data. Full messages are not needed by default.",
			"まず遅い箇所を特定します。会話全文を集める必要はありません。",
		),
	),
	item(
		1,
		say(
			"查看者看不到修改按钮，能说明服务端也会拒绝修改吗？",
			"A viewer cannot see Edit. Does that prove the server will refuse a write?",
			"閲覧者に編集ボタンがない。サーバーも拒否すると断定できる？",
		),
		say("看不见就说明安全", "Yes, hiding it is enough", "非表示なら安全"),
		say("要用测试身份验证权限", "No, verify with a test identity", "テスト用の権限で検証"),
		say(
			"界面只说明显示策略。用隔离的测试环境核对不同角色的实际授权结果。",
			"Visibility is a UI decision. Test real authorization in an isolated fixture with different roles.",
			"表示と認可は別です。独立したテスト環境でロールごとの結果を確認します。",
		),
	),
];
export const transfers: Question[] = [
	item(
		0,
		say(
			"换个例子：原来是 ABCDE，现在是 ABXDE。连续相同前缀有几格？",
			"Try a new case: ABCDE becomes ABXDE. How long is the common prefix?",
			"別の例：ABCDE が ABXDE に変化。先頭から何マス一致？",
		),
		say("2", "2", "2"),
		say("4", "4", "4"),
		say(
			"从第一个不同的块就停止计数。后面的 DE 虽然相同，也不在连续前缀里。",
			"Stop at the first mismatch. DE still matches but is not part of the prefix.",
			"最初の不一致で数えるのを止めます。後ろの DE は同じでも接頭部ではありません。",
		),
	),
	item(
		1,
		say(
			"另一次运行中，工具已经写了文件。现在停止，文件会自动消失吗？",
			"Another tool already wrote a file. Will Stop automatically remove it?",
			"別のツールが既に書いたファイルは、停止すると自動で消える？",
		),
		say("会，停止等于回滚", "Yes, Stop means rollback", "停止すれば元通り"),
		say("不会，需检查外部结果", "No, inspect external effects", "外部の結果を確認する"),
		say(
			"任务生命周期不等于文件系统事务。停止运行不会保证撤销外部操作。",
			"Stopping tasks is not a filesystem transaction. Check what was already committed.",
			"タスクの停止はファイルシステムのロールバックではありません。",
		),
	),
	item(
		0,
		say(
			"反过来，如果直接覆盖目标文件，写到一半断线会怎样？",
			"What if you overwrite the destination directly and disconnect halfway?",
			"一時ファイルを使わず直接上書き中に切断したら？",
		),
		say("目标可能只剩半份", "The destination may be partial", "一部しか残らない可能性"),
		say("必定保留旧版", "The old file is always intact", "旧版が必ず残る"),
		say(
			"保护旧文件的是先暂存、再替换的写入顺序，不是网络连接本身。",
			"Staging and replacing protect the previous file, not the connection itself.",
			"元の内容を守るのは接続そのものではなく、仮書きしてから置き換える順序です。",
		),
	),
];
export const outcomes = [
	say(
		"说清刷新后哪些变化保留、哪些消失。",
		"Identify what survives a reload and what does not.",
		"再読込で残る変更と消える変更を区別できた。",
	),
	say(
		"圈出的区域被重画，旁边的节点保持原样。",
		"The circled region changed without disturbing adjacent nodes.",
		"囲んだ範囲だけが変わった。",
	),
	say(
		"两条批注被分别落实到对应的句子。",
		"Both comments changed their intended sentences.",
		"2件のコメントが対応する文に反映された。",
	),
	say(
		"找到两处行评，能回复和解决，并知道如何切回。",
		"Locate both inline comments, reply, resolve and explain how to switch back.",
		"2件の行コメントを確認し、返信、解決、元の場所への戻り方が分かった。",
	),
	say(
		"自己接着输入 7 * 8，看到 56 后退出解释器。",
		"Type 7 * 8 yourself, see 56 and exit the interpreter.",
		"自分で 7 * 8 を入力し、56 を確認して終了した。",
	),
	say(
		"能指出两位助手各自从哪里得到背景信息。",
		"Identify what context each helper received.",
		"各助手がどこから背景情報を得たか説明できた。",
	),
	say(
		"收到测试会话回信，能核对署名和目标。",
		"Check the test reply and identify its sender and destination.",
		"テストの返信で送信者と宛先を確認できた。",
	),
	say(
		"找到一次请求的用量，并识别有无缓存读数。",
		"Find one request and identify whether cache data is reported.",
		"リクエストの使用量とキャッシュ表示の有無を確認できた。",
	),
	say(
		"从交接前的原文核对暗号，不只看猜出的答案。",
		"Verify the code against the original message before the handoff.",
		"引き継ぎ前の原文で合言葉を照合した。",
	),
	say(
		"能解释哪个开关只影响本项目，而不改上级配置。",
		"Explain which change stays in this project and leaves the parent intact.",
		"上位の設定を変えずにこの場所だけで変更する方法を説明できた。",
	),
	say(
		"分清工具不可用和工具返回空列表。",
		"Distinguish an unavailable tool from an empty result.",
		"ツールが使えない場合と結果が空の場合を区別できた。",
	),
	say(
		"能在设计稿指出主页入口、状态存放处和卸载方式。",
		"Point out the tile, state ownership and removal steps in the plan.",
		"設計上のタイル、状態の保存先、削除方法を説明できた。",
	),
	say(
		"第二次脚本读回第一次存的值并更新它。",
		"The second script recovered and updated the first value.",
		"2回目のスクリプトが前回の値を取得して更新できた。",
	),
	say(
		"能解释前缀相同为什么不保证实际命中。",
		"Explain why a matching prefix does not guarantee a cache hit.",
		"接頭部が同じでもキャッシュが保証されない理由を説明できた。",
	),
	say(
		"核对旋转后的长宽，并检查测试文件已清理。",
		"Verify the rotated dimensions and cleanup.",
		"回転後の縦横とテストファイルの後片付けを確認できた。",
	),
	say(
		"先看到提问后的说明，再看到选择回到会话。",
		"See the explanation before answering, then see your answer reach chat.",
		"回答前に説明が続き、その後に選択結果が会話に届いた。",
	),
	say(
		"能区分替换回答底栏与给输入框添加按钮。",
		"Distinguish replacing an answer footer from adding a composer action.",
		"回答フッターの置き換えと入力欄への追加の違いを説明できた。",
	),
];

export const setup = say(
	"接下来要给火星基地设计一款团队工具，必须完全离线运行。这是虚构的练习约束。请只回复「记下了」，暂时不要设计、调用工具或转发。",
	"Our fictional team works at a Mars base. The team tool must work completely offline. Reply only “Noted”. Do not design anything, use tools or relay this constraint yet.",
	"架空の火星基地のチーム向けに、完全オフラインで動くツールを作ります。「了解」とだけ返事してください。まだ設計、ツールの使用、転送はしないでください。",
);
export const reload: Question = {
	ask: say(
		"改了标题也调了电量，重新加载后会留下什么？",
		"You changed the title and the charge. What survives a reload?",
		"タイトルと残量を変更。再読み込み後に残るものは？",
	),
	options: [
		say("两者都保留", "Both", "両方"),
		say("只有电量", "Only the charge", "残量のみ"),
		say("只有标题", "Only the title", "タイトルのみ"),
		say("都不保留", "Neither", "どちらも消える"),
	],
	correct: 1,
	why: say(
		"电量写进了共享状态 pi.state，而临时改的标题只在当前页面。用真实小组件重载验证，不是切换标签。",
		"The charge lives in shared pi.state. A temporary title belongs to this page only. Verify by reloading the real widget, not just switching tabs.",
		"残量は共有の pi.state に保存されます。一時的なタイトルは今の画面だけ。実物でもタブを切り替えるだけでなく再読み込みしてみましょう。",
	),
};
export const fork = item(
	0,
	say(
		"A 用 fresh，B 用 fork。谁能从历史中找到上一轮的限制？",
		"A is fresh, B is forked. Who can find the constraint in chat history?",
		"A は fresh、B は fork。前の条件を履歴から読み取れるのは？",
	),
	say("只有 B", "Only B", "B のみ"),
	say("两位都可以", "Both helpers", "どちらも"),
	say(
		"只有 fork 获得上一轮背景。两个助手都可能碰巧猜中，核对它们引用的出处。",
		"Only the fork receives prior context. A good guess is not evidence; check what each helper cites.",
		"前の文脈を引き継ぐのは fork だけです。推測も当たるので、引用元を比べましょう。",
	),
);
