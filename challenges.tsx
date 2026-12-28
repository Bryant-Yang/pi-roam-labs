import type { NoteText } from "./content/types.ts";
import type { T } from "./interface.ts";
import type { Locale } from "./model.ts";
import ui from "./playground.module.css";
import { decisions, fork, reload, transfers } from "./practice.ts";
import { useDraft } from "./resume.tsx";
import { demos, options, rows } from "./simulations.ts";
import { Choice } from "./studio.tsx";

type View = { locale: Locale; t: T };
export function Experiment({ index, locale, t }: { index: number } & View) {
	const [pick, setPick] = useDraft("prediction", undefined);
	const [power, setPower] = useDraft("power", 73);
	if (index !== 0 && index !== 5) return null;
	return (
		<div className={ui.board}>
			{index === 0 ? (
				<label className={ui.meter}>
					{t("labDemo")}
					<span>
						{t(pick === undefined ? "changedTitle" : "resetTitle")} · {power}%
					</span>
					<input
						type="range"
						min="0"
						max="100"
						value={power}
						onChange={(e) => {
							setPower(e.currentTarget.valueAsNumber);
							setPick(undefined);
						}}
					/>
				</label>
			) : (
				<strong>{t("think")}</strong>
			)}
			<Choice q={index === 0 ? reload : fork} locale={locale} t={t} selected={pick} onAnswer={setPick} />
		</div>
	);
}
export function Note({ index, card, locale, t, unlock }: { index: number; card: NoteText; unlock: () => void } & View) {
	const [pick, setPick] = useDraft("decision", undefined);
	return (
		<>
			<div className={ui.board}>
				<Choice
					q={decisions[index]}
					locale={locale}
					t={t}
					canReveal
					selected={pick}
					onAnswer={(n) => {
						setPick(n);
						if (n === decisions[index].correct) unlock();
					}}
				/>
			</div>
			{pick !== undefined && (
				<>
					<h3>{card.title}</h3>
					<ol className={ui.points}>
						{card.points.map((point) => (
							<li key={point}>{point}</li>
						))}
					</ol>
					<aside>
						<strong>{t("take")}</strong>
						{card.takeaway}
					</aside>
				</>
			)}
		</>
	);
}
export function Walkthrough({ index, locale, t, unlock }: { index: number; unlock: () => void } & View) {
	const [step, setStep] = useDraft("walk", 0);
	const [pick, setPick] = useDraft("guess", undefined);
	const [applied, setApplied] = useDraft("applied", undefined);
	const [seen, setSeen] = useDraft("endings", []);
	const phases = demos[index].phases;
	const phase = phases[step];
	const data = rows(phase, locale);
	const percent = index === 2 ? phase.rows.find(([name]) => name === "Sent")?.[1].match(/(\d+)%/)?.[1] : undefined;
	function move(to: number) {
		setPick(undefined);
		setStep(to);
		if (phases[to].terminal) {
			setSeen((prev) => (prev.includes(to) ? prev : [...prev, to]));
		}
	}
	return (
		<>
			<p className={ui.muted}>{t("local")}</p>
			<div className={ui.board}>
				<div aria-live="polite" aria-atomic="true">
					{percent !== undefined && (
						<progress
							className={ui.upload}
							aria-label={data[phase.rows.findIndex(([name]) => name === "Sent")][0]}
							max={100}
							value={Number(percent)}
						/>
					)}
					{data.map(([label, value], row) => (
						<div className={ui.row} key={label}>
							<b>{label}</b>
							{index === 0 ? (
								<span className={ui.tape}>
									{[...value].map((char, i) => (
										<span key={value.slice(0, i + 1)} data-hit={i < (phase.hits?.[row] ?? 0)}>
											{char}
										</span>
									))}
								</span>
							) : (
								<code>{value}</code>
							)}
						</div>
					))}
					<p>{phase.explain[locale]}</p>
				</div>
				{phase.prediction && (
					<Choice q={phase.prediction} t={t} locale={locale} selected={pick} onAnswer={setPick} />
				)}
				<div className={ui.actions}>
					{(!phase.prediction || pick !== undefined) &&
						options(phase, locale).map(({ text, to }, i) => (
							<button
								type="button"
								className={i === 0 ? ui.primary : undefined}
								key={to}
								onClick={() => move(to)}
							>
								{text}
							</button>
						))}
					{step !== 0 && (
						<button type="button" onClick={() => move(0)}>
							{t("restart")}
						</button>
					)}
				</div>
				<div className={ui.endings}>
					{t("endings")}{" "}
					<b>
						{seen.length} / {phases.filter((p) => p.terminal).length}
					</b>
				</div>
			</div>
			{phase.terminal && (
				<div className={ui.board}>
					<strong>{t("transfer")}</strong>
					<Choice
						q={transfers[index]}
						locale={locale}
						t={t}
						selected={applied}
						onAnswer={(n) => {
							setApplied(n);
							if (n === transfers[index].correct) unlock();
						}}
					/>
				</div>
			)}
		</>
	);
}
