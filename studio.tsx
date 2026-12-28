import { useRef } from "react";
import type { T } from "./interface.ts";
import type { Locale } from "./model.ts";
import ui from "./playground.module.css";
import type { Question } from "./practice.ts";
export const say = (zh: string, en: string, ja: string) => ({ zh, en, ja });
export type StudioProps = { locale: Locale; t: T; unlock: () => void };
export function Choice({
	q,
	locale,
	t,
	onAnswer,
	selected,
	canReveal = false,
}: { q: Question; onAnswer: (value: number) => void; selected?: number; canReveal?: boolean } & Pick<
	StudioProps,
	"locale" | "t"
>) {
	const solved = selected !== undefined;
	const first = useRef<HTMLButtonElement>(null);
	return (
		<div className={ui.quiz} data-quiz="">
			<h3>{q.ask[locale]}</h3>
			<div className={ui.answers}>
				{q.options.map((opt, n) => (
					<button
						type="button"
						key={opt.en}
						ref={n === 0 ? first : undefined}
						data-right={solved && n === q.correct}
						aria-pressed={selected === n}
						onClick={() => onAnswer(n)}
					>
						<b>{String.fromCharCode(65 + n)}</b>
						{opt[locale]}
					</button>
				))}
			</div>
			{!solved && canReveal && (
				<button
					type="button"
					className={ui.quiet}
					onClick={() => {
						first.current?.focus({ preventScroll: true });
						onAnswer(-1);
					}}
				>
					{t("reveal")}
				</button>
			)}
			<div aria-live="polite">
				{solved && (
					<p>
						<strong>
							{selected === q.correct ? t("correct") : `${t("instead")} ${q.options[q.correct][locale]}`}
						</strong>{" "}
						{q.why[locale]}
					</p>
				)}
			</div>
		</div>
	);
}
