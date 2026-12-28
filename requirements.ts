function tri(zh: string, en: string, ja: string) {
	return { zh, en, ja };
}

// Same order as labInfo. These describe the exercise, not a live permission check.
export const requirements = [
	{
		kind: "create",
		need: tri(
			"Pi：会话 Editor、小组件 Write；你：Send",
			"Pi: session Editor, widget Write · You: Send",
			"Pi：セッションの Editor、ウィジェットの Write／あなた：Send",
		),
		effect: tri(
			"创建一个共享小组件；诊断按钮会发消息。",
			"Creates a shared widget. Its diagnostic button sends a message.",
			"共有ウィジェットを作成。診断ボタンでメッセージを送信します。",
		),
	},
	{
		kind: "create",
		need: tri(
			"Pi：会话 Editor、白板工具；你：Draw、Send",
			"Pi: session Editor, Canvas · You: Draw, Send",
			"Pi：セッションの Editor、Canvas／あなた：Draw、Send",
		),
		effect: tri(
			"保存共享笔迹；发送视区坐标和附言，不发截图。",
			"Saves shared strokes. Sends view coordinates and a note, not a screenshot.",
			"共有の筆跡は残ります。送るのは画像ではなく表示範囲の座標とメモです。",
		),
	},
	{
		kind: "create",
		need: tri(
			"Pi：会话 Editor、文档工具；你：Read、Send",
			"Pi: session Editor, Documents · You: Read, Send",
			"Pi：セッションの Editor、文書ツール／あなた：Read、Send",
		),
		effect: tri(
			"文档保存在会话内；发送的批注和引文进入对话。",
			"The session keeps the document. Sent comments and quotes enter chat.",
			"文書はセッションに保存され、送ったコメントと引用は会話に残ります。",
		),
	},
	{
		kind: "machine",
		need: tri(
			"Pi：机器 Work、命令执行、Git、VCS 评审",
			"Pi: machine Work, shell, Git, VCS reviews",
			"Pi：マシンの Work、コマンド実行、Git、VCS レビュー",
		),
		effect: tri(
			"在临时仓库提交；先切回会话原目录，再清理。",
			"Commits in a temporary repo. Restore the session folder before cleanup.",
			"一時リポジトリにコミット。削除前にセッションの作業場所を戻します。",
		),
	},
	{
		kind: "machine",
		need: tri(
			"终端、pi-env 服务、Python 3；Pi：Work；你：Use",
			"Terminals, pi-env daemon, Python 3 · Pi: Work · You: Use",
			"ターミナル、pi-env デーモン、Python 3／Pi：Work／あなた：Use",
		),
		effect: tri(
			"关网页不等于退出。输入 exit() 后关闭新终端。",
			"Python can outlive the page. Type exit(), then close the new terminal.",
			"ページを閉じても Python は動きます。exit() の後、新しいターミナルを閉じてください。",
		),
	},
	{
		kind: "agent",
		need: tri(
			"主 Agent 可用 spawn；先聊一轮虚构条件",
			"Main agent with spawn · Set a fictional constraint one turn earlier",
			"メインエージェントの spawn と、前のターンで決めた架空の条件",
		),
		effect: tri(
			"启动两个子 Agent；其中一位能看到早先的对话。",
			"Starts two helpers; one can see earlier chat.",
			"サブエージェントを 2 つ起動。片方は以前の会話を参照できます。",
		),
	},
	{
		kind: "message",
		need: tri(
			"主 Agent 可跨会话发信；自己的测试会话（may: start）",
			"Main agent messaging · Your own test session (may: start)",
			"メインエージェントの通信と、自分のテスト用宛先（may: start）",
		),
		effect: tri(
			"只发给选定会话；等署名回信，不读对方历史。",
			"Messages one chosen session. Waits for its reply; no history lookup.",
			"選んだ 1 件にだけ送信。相手の履歴は読まず、送信元付きの返信を待ちます。",
		),
	},
	{
		kind: "observe",
		need: tri(
			"会话信息：Configure（会话 Editor）",
			"Session Info: Configure (session Editor)",
			"セッション情報：Configure（セッションの Editor）",
		),
		effect: tri(
			"只读；面板会显示当前提示词和会话存储数据。",
			"Read-only. The pane shows the current prompt and stored session data.",
			"閲覧のみ。現在のプロンプトとセッションの保存データが表示されます。",
		),
	},
	{
		kind: "context",
		need: tri(
			"练习对话；handoff、历史读取、pi.search",
			"Practice chat · handoff, history read, pi.search",
			"練習用の会話、handoff、履歴の読み取り、pi.search",
		),
		effect: tri(
			"交接用摘要替换当前上下文；历史仍可查。",
			"Handoff replaces active context with a summary. History stays searchable.",
			"引き継ぎで現在の文脈が要約に替わります。履歴は検索できます。",
		),
	},
	{
		kind: "observe",
		need: tri(
			"things 查询、可见的继承配置",
			"things lookup · Visible inherited settings",
			"things での照会と、閲覧できる継承設定",
		),
		effect: tri(
			"只查来源和权限；不改开关，也不隔离机器。",
			"Inspects inherited permissions. No edits, no sandbox.",
			"継承元と権限の確認のみ。設定変更やマシンの隔離はしません。",
		),
	},
	{
		kind: "observe",
		need: tri(
			"代码模式；查目录还需 models 工具",
			"Code mode · models for catalog lookup",
			"コードモード。モデル一覧の取得には models も必要",
		),
		effect: tri(
			"只查工具和模型清单；不生图、不分类。",
			"Lists tools and models only. No image generation or classification.",
			"ツールとモデルの一覧のみ。画像生成や分類は実行しません。",
		),
	},
	{
		kind: "preview",
		need: tri(
			"文档读取：pi:writing-plugins、pi:recipes",
			"Docs: pi:writing-plugins, pi:recipes",
			"文書の閲覧：pi:writing-plugins、pi:recipes",
		),
		effect: tri(
			"纯文字方案；不写文件、不安装、不新增磁贴。",
			"Text plan only. No files, plugin installation or new tile.",
			"文章での設計のみ。ファイル作成、インストール、タイル追加はしません。",
		),
	},
	{
		kind: "agent",
		need: tri(
			"同一对话内两次代码模式调用；store、load",
			"Two code mode calls in one chat · store, load",
			"同じ会話でコードモードを 2 回実行。store と load が必要",
		),
		effect: tri(
			"暂存计数，结束只清除演示键；不碰个人文件。",
			"Stores a counter, then clears only the demo key. No personal files.",
			"カウントを一時保存し、最後にデモ用のキーだけを削除。個人ファイルには触れません。",
		),
	},
	{
		kind: "observe",
		need: tri(
			"会话 Configure（Editor）；实测需两条相邻请求",
			"Session Configure (Editor) · Two adjacent requests to compare",
			"セッションの Configure（Editor）。実測には連続した 2 件のリクエスト",
		),
		effect: tri(
			"只读跟踪，不改配置；示例不代表实际命中。",
			"View traces without edits. Sample cache hits aren’t measurements.",
			"トレースの閲覧のみ。設定は変えず、例と実測を区別します。",
		),
	},
	{
		kind: "machine",
		need: tri(
			"机器 Work、本地脚本、已装 pi-images 及 WASM",
			"Machine Work · Local scripts · pi-images and WASM already available",
			"マシンの Work、ローカル実行環境、導入済みの pi-images と WASM",
		),
		effect: tri(
			"只处理合成图；核对临时文件清理结果。",
			"Processes a synthetic image only. Check the temporary file cleanup report.",
			"合成画像のみを処理。一時ファイルの削除結果を確認してください。",
		),
	},
	{
		kind: "message",
		need: tri(
			"ask、request_schema；须能指定本人为唯一收件人",
			"ask, request_schema · You as the sole verified recipient",
			"ask、request_schema。宛先を自分 1 人に特定できること",
		),
		effect: tri(
			"只向本人发一题；会话读者也能看到答案。",
			"One question goes only to you. Session readers can see your answer.",
			"質問は自分だけに 1 件。回答はセッションの閲覧者にも見えます。",
		),
	},
	{
		kind: "preview",
		need: tri(
			"文档读取：pi:ui-extension-points",
			"Docs: pi:ui-extension-points",
			"文書の閲覧：pi:ui-extension-points",
		),
		effect: tri(
			"文字预览徽章；不改界面、不安装、不记录已读。",
			"Text mockup only. No UI changes, installation or read tracking.",
			"バッジは文章での見本のみ。画面変更、インストール、既読記録はしません。",
		),
	},
] as const;
