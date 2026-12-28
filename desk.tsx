import { type Dispatch, type SetStateAction, useLayoutEffect, useRef, useState } from "react";
import { plates } from "./art.ts";
import { advanced, studios } from "./catalog.ts";
import { Experiment, Note, Walkthrough } from "./challenges.tsx";
import { en } from "./content/en.ts";
import { ja } from "./content/ja.ts";
import type { LabText } from "./content/types.ts";
import { zh } from "./content/zh.ts";
import { type T, translator } from "./interface.ts";
import {
	type Choice,
	choice,
	filters,
	key,
	type Locale,
	labInfo,
	matches,
	merge,
	readCode,
	type Section,
	sections,
	sizes,
	tag,
	topics,
	writeCode,
} from "./model.ts";
import ui from "./playground.module.css";
import { decisions, outcomes, setup } from "./practice.ts";
import { requirements } from "./requirements.ts";
import { More, useDraft, usePanelScroll } from "./resume.tsx";
import { demos } from "./simulations.ts";

export type Submit = (prompt: string) => Promise<boolean>;
type Props = {
	locale: Locale;
	pref: Choice;
	onLanguage: (l: Choice) => void;
	tried: string[];
	setTried: Dispatch<SetStateAction<string[]>>;
	done: string[];
	setDone: Dispatch<SetStateAction<string[]>>;
	submit?: Submit;
	inSession: boolean;
};
const courses = { en, zh, ja };
const glyphs = {
	book: "M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14",
	search: "M17 17l5 5M19 11a8 8 0 1 1-16 0 8 8 0 1 1 16 0",
	ok: "m4 12 5 5L20 6",
	next: "m9 5 7 7-7 7",
	back: "m11 5-7 7 7 7M4 12h16",
	copy: "M9 9h12v12H9zM14 5V3H3v11h2",
	globe: "M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0M2 12h20M12 2c-6 4-6 16 0 20 6-4 6-16 0-20",
	flag: "M5 21V4c5-4 9 4 15 0v10c-6 4-10-4-15 0",
};
function Icon({ id }: { id: keyof typeof glyphs }) {
	return (
		<svg
			aria-hidden="true"
			width="18"
			height="18"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<path d={glyphs[id]} />
		</svg>
	);
}
function Plate({ section, index, checked }: { section: Section; index: number; checked: boolean }) {
	const art = plates[section][index];
	return (
		<span className={ui.plate} style={{ background: `linear-gradient(137deg,${art.sky},${art.horizon})` }}>
			<img src={art.src} alt="" width="320" height="160" draggable={false} />
			<span className={ui.tag}>{tag(section, index)}</span>
			{checked && (
				<span className={ui.stamp}>
					<Icon id="ok" />
				</span>
			)}
		</span>
	);
}
function overview(locale: Locale, section: Section) {
	const course = courses[locale];
	switch (section) {
		case "labs":
			return course.labs.map((x, i) => ({
				...x,
				terms: [
					labInfo[i][1],
					x.why,
					x.watch,
					x.prompt,
					x.warning ?? "",
					requirements[i].need[locale],
					requirements[i].effect[locale],
				],
			}));
		case "cards":
			return [
				...course.cards.map((x, i) => ({
					...x,
					terms: [topics[i], x.title, decisions[i].ask[locale], ...x.points, x.takeaway],
				})),
				...advanced.map((x) => ({
					name: x.name[locale],
					caption: x.caption[locale],
					terms: [
						x.note[locale],
						demos[x.demo].name[locale],
						...demos[x.demo].phases.map((p) => p.explain[locale]),
					],
				})),
			];
		case "sims":
			return studios.map((x) => ({
				name: x.name[locale],
				caption: x.caption[locale],
				terms: [x.terms[locale], ...x.labs.map((n) => tag("labs", n - 1))],
			}));
	}
}
export function Desk({ locale, pref, onLanguage, tried, setTried, done, setDone, submit, inSession }: Props) {
	const t = translator(locale),
		course = courses[locale];
	const [section, setSection] = useDraft("section", inSession ? "labs" : "sims");
	const [focus, setFocus] = useDraft("focus", null);
	const [filter, setFilter] = useDraft("filter", "all");
	const [query, setQuery] = useDraft("query", "");
	const scroll = useRef<HTMLDivElement>(null),
		heading = useRef<HTMLHeadingElement>(null),
		restore = useRef<{ lesson?: string; jump?: string } | null>(
			focus === null ? null : focus === "help" ? {} : { lesson: key(section, focus) },
		),
		position = useRef(0);
	const items = overview(locale, section);
	const visible = items
		.map((x, i) => ({ i, ...x }))
		.filter(
			(x) =>
				(section !== "labs" || filter === "all" || labInfo[x.i][0] === filter) &&
				matches(query, [tag(section, x.i), x.name, x.caption, ...x.terms]),
		);
	const count = items.filter((_, i) => done.includes(key(section, i))).length;
	const index = typeof focus === "number" ? focus : 0;
	const id = key(section, index),
		checked = done.includes(id);
	const pos = visible.findIndex((x) => x.i === index);
	const next = pos >= 0 ? visible[pos + 1] : undefined;
	const advancedCard = section === "cards" ? advanced[index - course.cards.length] : undefined;
	const studio = section === "sims" ? studios[index] : undefined;
	const [unlocked, setUnlocked] = useDraft("unlocked", []);
	const unlock = () => {
		if (unlocked.includes(id)) return;
		setUnlocked((prev) => merge(prev, [id]));
		if (section !== "labs") record();
	};
	const record = () => setTried((prev) => merge(prev, [id]));
	const suggest = visible.find((x) => !done.includes(key(section, x.i)));
	const reset = () => {
		setDone([]);
		setTried([]);
		setUnlocked([]);
	};
	const toggle = (value: boolean) => setDone((prev) => (value ? merge(prev, [id]) : prev.filter((x) => x !== id)));
	function open(which: number | "help", trigger: HTMLButtonElement) {
		position.current = scroll.current?.scrollTop ?? 0;
		restore.current = trigger.dataset;
		setFocus(which);
	}
	function visitLab(n: number, el: HTMLButtonElement) {
		clear();
		position.current = 0;
		restore.current = el.dataset;
		setSection("labs");
		setFocus(n - 1);
	}
	function clear() {
		setQuery("");
		setFilter("all");
	}
	useLayoutEffect(() => {
		if (!scroll.current) return;
		if (focus !== null) {
			const el = scroll.current;
			const back = (event: KeyboardEvent) => {
				if (event.key === "Escape" && !event.defaultPrevented && !(event.target instanceof HTMLSelectElement)) {
					event.stopPropagation();
					setFocus(null);
				}
			};
			el.addEventListener("keydown", back);
			scroll.current.scrollTop = 0;
			heading.current?.focus({ preventScroll: true });
			return () => el.removeEventListener("keydown", back);
		} else if (restore.current) {
			scroll.current.scrollTop = position.current;
			const previous = restore.current.lesson ?? restore.current.jump;
			const selector = previous ? `[data-lesson="${previous}"]` : "[data-guide]";
			const target = scroll.current.querySelector<HTMLButtonElement>(selector);
			target?.focus({ preventScroll: true });
			if (restore.current.jump) target?.scrollIntoView({ block: "nearest" });
			restore.current = null;
		}
	}, [focus, setFocus]);
	usePanelScroll(scroll, position);
	return (
		<div className={ui.root} lang={locale === "zh" ? "zh-Hans" : locale} data-roam-playground="" ref={scroll}>
			<div className={ui.body} data-section={section}>
				<header className={ui.top}>
					{focus === null ? (
						<div className={ui.brand}>
							<span>
								<Icon id="flag" />
							</span>
							<h1>{t("title")}</h1>
						</div>
					) : (
						<button type="button" className={ui.quiet} onClick={() => setFocus(null)}>
							<Icon id="back" />
							{t("back")}
						</button>
					)}
					<div className={ui.tools}>
						<label className={ui.locale}>
							<Icon id="globe" />
							<select
								aria-label={t("language")}
								value={pref}
								onChange={(e) => onLanguage(choice(e.target.value) ?? "auto")}
							>
								<option value="auto">{t("auto")}</option>
								<option value="zh">简体中文</option>
								<option value="en">English</option>
								<option value="ja">日本語</option>
							</select>
						</label>
						{focus === null && (
							<button
								type="button"
								data-guide=""
								aria-label={t("help")}
								title={t("help")}
								onClick={(e) => open("help", e.currentTarget)}
							>
								<Icon id="book" />
								<span className={ui.guideLabel}>{t("help")}</span>
							</button>
						)}
					</div>
				</header>
				{focus === null ? (
					<>
						<nav className={ui.tabs} aria-label={t("title")}>
							{sections.map((s) => (
								<button
									key={s}
									type="button"
									data-tab={s}
									aria-pressed={section === s}
									onClick={() => {
										if (section !== s) {
											setSection(s);
											clear();
										}
									}}
								>
									{t(s)} <span>{sizes[s]}</span>
								</button>
							))}
						</nav>
						<div className={ui.bar}>
							<label className={ui.search}>
								<Icon id="search" />
								<input
									type="search"
									aria-label={t("find")}
									placeholder={t("find")}
									value={query}
									onChange={(e) => setQuery(e.target.value)}
								/>
							</label>
							{section === "sims" && <span className={ui.noteLine}>{t("simHint")}</span>}
							<div className={ui.track} title={t("done")} aria-live="polite">
								<span>
									<Icon id="ok" /> {count} / {sizes[section]}
								</span>
								<progress aria-label={t("done")} max={sizes[section]} value={count} />
							</div>
						</div>
						{section === "labs" && (
							<div className={ui.filters}>
								<strong>{t("routes")}</strong>
								{filters.map((f) => (
									<button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}>
										{t(f)}
									</button>
								))}
							</div>
						)}
						{section === "labs" && suggest && !query && (
							<button
								type="button"
								className={ui.jump}
								data-jump={key(section, suggest.i)}
								onClick={(e) => open(suggest.i, e.currentTarget)}
							>
								<Icon id="flag" />
								{count ? t("resume") : t("start")}
								<b>
									{tag(section, suggest.i)} · {suggest.name}
								</b>
								<Icon id="next" />
							</button>
						)}
						<div className={section === "sims" ? ui.studios : ui.grid}>
							{visible.map((x) => {
								const mark = done.includes(key(section, x.i));
								const seen = !mark && tried.includes(key(section, x.i));
								const kind =
									section === "labs"
										? t(requirements[x.i].kind)
										: section === "cards" && x.i >= course.cards.length
											? t("advanced")
											: "";
								return (
									<button
										type="button"
										key={x.i}
										data-lesson={key(section, x.i)}
										className={ui.tile}
										aria-label={`${tag(section, x.i)} · ${x.name} · ${x.caption} ${kind}${mark ? ` · ${t("done")}` : seen ? ` · ${t("seen")}` : ""}`}
										onClick={(e) => open(x.i, e.currentTarget)}
									>
										<Plate section={section} index={x.i} checked={mark} />
										<span className={ui.caption}>
											<strong>
												{x.name}
												<Icon id="next" />
											</strong>
											<span>{x.caption}</span>
											{(kind || seen) && (
												<small>
													{kind}
													{seen && `${kind ? " · " : ""}${t("seen")}`}
												</small>
											)}
										</span>
									</button>
								);
							})}
						</div>
						{visible.length === 0 && (
							<div className={ui.empty}>
								<p>{t("empty")}</p>
								<button type="button" onClick={clear}>
									{t("clear")}
								</button>
							</div>
						)}
					</>
				) : focus === "help" ? (
					<article className={ui.article}>
						<h2 ref={heading} tabIndex={-1}>
							{t("help")}
						</h2>
						<Help t={t} done={done} setDone={setDone} tried={tried} setTried={setTried} reset={reset} />
					</article>
				) : (
					<article className={ui.article} data-detail={id}>
						{studio ? (
							<div className={ui.studioHead}>
								<div>
									<div className={ui.meta}>{tag("sims", index)}</div>
									<h2 ref={heading} tabIndex={-1}>
										{studio.name[locale]}
									</h2>
									<p className={ui.muted}>{t("local")}</p>
								</div>
								<Plate section="sims" index={index} checked={checked} />
							</div>
						) : (
							<>
								<div className={ui.hero}>
									<Plate section={section} index={index} checked={checked} />
								</div>
								<div className={ui.meta}>
									{section === "labs" ? labInfo[index][1] : section === "cards" ? topics[index] : t("sims")}
								</div>
								<h2 ref={heading} tabIndex={-1}>
									{items[index].name}
								</h2>
							</>
						)}
						{section === "labs" ? (
							<Lab
								index={index}
								locale={locale}
								key={`${id}:${locale}`}
								lab={course.labs[index]}
								t={t}
								submit={submit}
								inSession={inSession}
								unlock={unlock}
								onTried={record}
							/>
						) : advancedCard ? (
							<div key={id}>
								<aside>
									<strong>{t("take")}</strong>
									{advancedCard.note[locale]}
								</aside>
								<More className={ui.more} title={`${t("explore")} · ${demos[advancedCard.demo].name[locale]}`}>
									<Walkthrough index={advancedCard.demo} locale={locale} t={t} unlock={unlock} />
								</More>
							</div>
						) : section === "cards" ? (
							<Note key={id} index={index} locale={locale} t={t} card={course.cards[index]} unlock={unlock} />
						) : (
							studio && <studio.View key={id} locale={locale} t={t} unlock={unlock} />
						)}
						{section !== "labs" && !checked && !unlocked.includes(id) && (
							<p className={ui.muted}>{t("verifiedHint")}</p>
						)}
						<div className={ui.end}>
							<button
								type="button"
								disabled={!checked && (section !== "labs" || index === 5) && !unlocked.includes(id)}
								data-verify=""
								aria-pressed={checked}
								title={checked ? t("unmark") : t("mark")}
								onClick={() => {
									record();
									toggle(!checked);
								}}
							>
								<Icon id="ok" />
								{checked ? t("done") : t("mark")}
							</button>
							<button type="button" className={ui.quiet} onClick={() => setFocus(next?.i ?? null)}>
								{next ? t("next") : t("finish")}
								<Icon id="next" />
							</button>
						</div>
						{studio && (
							<div className={ui.related}>
								<strong>{t("related")}</strong>
								{studio.labs.map((n) => (
									<button
										type="button"
										key={n}
										data-jump={key("labs", n - 1)}
										onClick={(e) => visitLab(n, e.currentTarget)}
									>
										{tag("labs", n - 1)} · {course.labs[n - 1].name}
										<Icon id="next" />
									</button>
								))}
							</div>
						)}
					</article>
				)}
			</div>
		</div>
	);
}
type LabProps = {
	index: number;
	locale: Locale;
	lab: LabText;
	t: T;
	submit?: Submit;
	inSession: boolean;
	unlock: () => void;
	onTried: () => void;
};
function Lab(props: LabProps) {
	const { index, locale, lab, t } = props;
	const req = requirements[index];
	const [second, setSecond] = useDraft("second", false);
	const first = index === 5 && !second;
	return (
		<>
			<p>{lab.why}</p>
			{index === 0 && <Experiment index={index} t={t} locale={locale} />}
			<dl className={ui.requirements}>
				<dt>{t("need")}</dt>
				<dd>{req.need[locale]}</dd>
				<dt>{t("effect")}</dt>
				<dd>{req.effect[locale]}</dd>
			</dl>
			<aside>
				<strong>{t("watch")}</strong>
				{lab.watch}
			</aside>
			{index === 5 && <h3>{t(first ? "stepOne" : "stepTwo")}</h3>}
			{index === 5 && second && <Experiment index={index} t={t} locale={locale} />}
			<Prompt key={first ? "setup" : "task"} {...props} text={first ? setup[locale] : lab.prompt} />
			{first ? (
				<>
					<p>{t("wait")}</p>
					<div className={ui.actions}>
						<button
							type="button"
							onClick={() => {
								props.unlock();
								setSecond(true);
							}}
						>
							{t("ready")}
						</button>
					</div>
				</>
			) : (
				<aside>
					<strong>{t("self")}</strong>
					{outcomes[index][locale]}
				</aside>
			)}
		</>
	);
}
function Prompt({ lab, t, submit, inSession, onTried, text }: LabProps & { text: string }) {
	const [stage, setStage] = useState<"ready" | "confirm" | "pending" | "failed" | "sent">("ready");
	const [copy, setCopy] = useState<null | "copied" | "copyFail">(null);
	const locked = useRef(false);
	const prompt = useRef<HTMLPreElement>(null);
	const review = useRef<HTMLElement>(null);
	const trigger = useRef<HTMLButtonElement>(null);
	// Never focus Send by default. Escape dismisses the confirmation without leaving the lab.
	useLayoutEffect(() => {
		const el = review.current;
		if (stage !== "confirm" || !el) return;
		el.focus();
		const close = (event: KeyboardEvent) => {
			if (event.key === "Escape" && !event.defaultPrevented) {
				event.stopPropagation();
				event.preventDefault();
				setStage("ready");
			}
		};
		el.addEventListener("keydown", close);
		return () => el.removeEventListener("keydown", close);
	}, [stage]);
	const lastStage = useRef(stage);
	useLayoutEffect(() => {
		if (lastStage.current === "confirm" && stage === "ready") trigger.current?.focus();
		lastStage.current = stage;
	}, [stage]);
	async function copyText() {
		try {
			await navigator.clipboard.writeText(text);
			setCopy("copied");
		} catch {
			setCopy("copyFail");
			if (prompt.current) {
				const range = document.createRange();
				range.selectNodeContents(prompt.current);
				const s = window.getSelection();
				s?.removeAllRanges();
				s?.addRange(range);
			}
		}
	}
	async function send() {
		if (!submit || stage !== "confirm" || locked.current) return;
		locked.current = true;
		setStage("pending");
		let success = false;
		try {
			success = await submit(text);
		} catch {
			success = false;
		}
		setStage(success ? "sent" : "failed");
		if (success) onTried();
		else locked.current = false;
	}
	return (
		<>
			<h3>{t("instruction")}</h3>
			<pre className={ui.prompt} ref={prompt}>
				{text}
			</pre>
			{lab.warning && <p className={ui.notice}>{lab.warning}</p>}
			{!submit && <p className={ui.muted}>{inSession ? t("noSend") : t("offline")}</p>}
			{submit && stage === "confirm" ? (
				<section className={ui.confirm} ref={review} tabIndex={-1} aria-label={t("confirm")}>
					<p>{t("caution")}</p>
					<p className={ui.muted}>{t("work")}</p>
					<div className={ui.actions}>
						<button type="button" onClick={() => setStage("ready")}>
							{t("cancel")}
						</button>
						<button type="button" className={ui.primary} data-send="" onClick={send}>
							{t("confirm")}
						</button>
					</div>
				</section>
			) : (
				<div className={ui.actions}>
					<button type="button" onClick={copyText}>
						<Icon id="copy" />
						{t("copy")}
					</button>
					{submit && stage !== "sent" && (
						<button
							type="button"
							className={ui.primary}
							ref={trigger}
							data-try=""
							disabled={stage === "pending"}
							onClick={() => setStage("confirm")}
						>
							{stage === "pending" ? t("pending") : t("send")}
						</button>
					)}
				</div>
			)}
			<output className={ui.status}>
				{stage === "sent" || stage === "failed" ? t(stage) : copy ? t(copy) : null}
			</output>
		</>
	);
}
function Help({
	t,
	done,
	setDone,
	tried,
	setTried,
	reset,
}: Pick<Props, "tried" | "done" | "setDone" | "setTried"> & { t: T; reset: () => void }) {
	const [code, setCode] = useState(""),
		[info, setInfo] = useState<"invalid" | "imported" | null>(null),
		[ask, setAsk] = useState(false);
	function restore() {
		const value = readCode(code);
		if (!value) {
			setInfo("invalid");
			return;
		}
		setDone((prev) => merge(prev, value.verified));
		setTried((prev) => merge(prev, value.tried));
		setInfo("imported");
		setCode("");
		setAsk(false);
	}
	return (
		<>
			<p>{t("tour")}</p>
			<p>{t("guide")}</p>
			<p>{t("shortcuts")}</p>
			<p className={ui.notice}>{t("safety")}</p>
			<h3>{t("progress")}</h3>
			<p>{t("storage")}</p>
			<input
				readOnly
				className={ui.field}
				aria-label={t("progress")}
				value={writeCode(tried, done)}
				onFocus={(e) => e.target.select()}
			/>
			<input
				className={ui.field}
				value={code}
				maxLength={4096}
				onChange={(e) => {
					setCode(e.target.value);
					setInfo(null);
				}}
				placeholder={t("importHint")}
				aria-label={t("importHint")}
			/>
			<output className={ui.status}>{info && t(info)}</output>
			{ask ? (
				<div className={ui.actions}>
					<button type="button" onClick={() => setAsk(false)}>
						{t("cancel")}
					</button>
					<button
						type="button"
						onClick={() => {
							reset();
							setAsk(false);
							setInfo(null);
						}}
					>
						{t("resetConfirm")}
					</button>
				</div>
			) : (
				<div className={ui.actions}>
					<button type="button" className={ui.primary} disabled={!code.trim()} onClick={restore}>
						{t("import")}
					</button>
					<button type="button" disabled={!done.length && !tried.length} onClick={() => setAsk(true)}>
						{t("reset")}
					</button>
				</div>
			)}
		</>
	);
}
