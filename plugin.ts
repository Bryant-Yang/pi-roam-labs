import { plugin } from "@earendil-works/pi-roam/v1";
export const playground = plugin("bryant.playground");
export const app = playground.app("app");
export const messages = playground.messages({
	en: {
		title: "Pi Roam Labs",
		rail: "Roam Labs",
		open: "Open Roam Labs beside chat",
		close: "Close the Roam Labs panel",
		app: "Open Pi Roam Labs",
	},
	"zh-Hans": {
		title: "Pi Roam 实验室",
		rail: "实验室",
		open: "在聊天旁打开实验室",
		close: "收起实验室面板",
		app: "打开 Pi Roam 实验室",
	},
	zh: {
		title: "Pi Roam 实验室",
		rail: "实验室",
		open: "在聊天旁打开实验室",
		close: "收起实验室面板",
		app: "打开 Pi Roam 实验室",
	},
	ja: {
		title: "Pi Roam 体験ラボ",
		rail: "体験ラボ",
		open: "チャットの横で体験ラボを開く",
		close: "体験ラボを閉じる",
		app: "Pi Roam 体験ラボを開く",
	},
});
