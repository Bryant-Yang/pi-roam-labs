import { say } from "./studio.tsx";
import { Builder, meta as builder } from "./studios/builder.tsx";
import { Cache, meta as cache } from "./studios/cache.tsx";
import { Memory, meta as memory } from "./studios/memory.tsx";
import { Team, meta as team } from "./studios/team.tsx";

// Related labs are human-facing numbers. Opening one never submits a prompt.
export const studios = [
	{ ...memory, View: Memory, labs: [9, 8] },
	{ ...team, View: Team, labs: [6, 7] },
	{ ...cache, View: Cache, labs: [14, 8] },
	{ ...builder, View: Builder, labs: [10, 11, 12] },
] as const;
export const advanced = [
	{
		demo: 1,
		name: say(
			"工具跑完，回答就结束了吗？",
			"Do finished tools mean a finished answer?",
			"ツールが終われば回答も終わる？",
		),
		caption: say("并行调用、等待和中止", "Parallel calls, waiting and stopping", "並列呼び出し・待機・停止"),
		note: say(
			"常规工具轮中，生成任务等待所有工具返回，再把结果交给下一轮生成。收到错误也算收到了一个结果，不代表操作成功。",
			"In an ordinary tool round, generation waits for every tool to settle, then hands results to the next generation. An error is a result, not a success.",
			"通常は全ツールの結果を待って次の生成に渡します。エラーも結果の一つですが、成功ではありません。",
		),
	},
	{
		demo: 2,
		name: say("上传断线后能直接重试吗？", "Is it safe to retry an upload?", "切れた転送は再試行していい？"),
		caption: say(
			"临时文件、替换和丢失的回执",
			"Staging, replacement and lost receipts",
			"一時保存・置換・応答の消失",
		),
		note: say(
			"通过 Files 上传时，完整文件写好后才替换原件。没收到回执，不等于替换失败。先核对目标，再决定要不要重传。",
			"Files uploads replace the original only after a complete write. A missing receipt does not prove failure. Check the destination before retrying.",
			"Files では書き込みが完了してから元のファイルを置換します。応答がなくても失敗とは限りません。まず宛先を確認しましょう。",
		),
	},
] as const;
