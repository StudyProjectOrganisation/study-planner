import type { DashboardWeekDay } from "@study-planner/shared/schema/dashboard";
import { CalendarDays } from "lucide-react";
import { toLocalDateKey } from "./date";
import { formatDuration } from "./duration";
import { StudyBlockCard } from "./StudyBlockCard";

const weekdayFormatter = new Intl.DateTimeFormat("en", {
	weekday: "short",
	timeZone: "UTC",
});

function weekdayLabel(date: string): string {
	return weekdayFormatter.format(new Date(`${date}T00:00:00.000Z`));
}

export function WeekBoard({
	weekLabel,
	days,
}: {
	weekLabel: string;
	days: DashboardWeekDay[];
}) {
	const todayIso = toLocalDateKey(new Date());
	const activeDays = days.filter((day) => day.blocks.length > 0).length;

	return (
		<article className="rounded-3xl border border-outline bg-white p-5 shadow-[0_1px_3px_rgba(11,13,26,0.07)] sm:p-6">
			<div className="flex flex-wrap items-start justify-between gap-3">
				<div>
					<h2 className="font-heading text-lg font-semibold text-on-surface">
						Your week, balanced
					</h2>
					<p className="mt-1 text-sm text-on-surface-muted">
						{activeDays === 0
							? "No blocks planned for this week yet."
							: `${activeDays} of ${days.length} days have study blocks.`}
					</p>
				</div>
				<span className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-outline bg-surface-container-low px-2.5 py-1 text-xs font-medium text-on-surface-muted">
					<CalendarDays aria-hidden="true" className="size-3.5" />
					{weekLabel}
				</span>
			</div>

			<section
				aria-label="Study week by day"
				// biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable week region must be keyboard-focusable so off-screen days can be scrolled into view
				tabIndex={0}
				className="mt-5 overflow-x-auto rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
			>
				<ol className="grid min-w-[560px] grid-cols-5 gap-3">
					{days.map((day) => {
						const totalMinutes = day.blocks.reduce(
							(sum, block) => sum + block.minutes,
							0,
						);
						const isToday = day.date === todayIso;

						return (
							<li
								key={day.date}
								aria-current={isToday ? "date" : undefined}
								className={`flex min-h-44 flex-col rounded-xl border p-3 ${
									isToday
										? "border-inverse-surface bg-surface-tint"
										: "border-outline bg-background"
								}`}
							>
								<div className="flex items-baseline justify-between gap-2">
									<h3 className="font-heading text-sm font-semibold text-on-surface">
										{weekdayLabel(day.date)}
									</h3>
									<span className="text-xs tabular-nums text-on-surface-muted">
										{Number(day.date.slice(8, 10))}
									</span>
								</div>
								<p className="mt-0.5 text-xs tabular-nums text-on-surface-muted">
									{isToday
										? `Today${totalMinutes > 0 ? ` · ${formatDuration(totalMinutes)}` : ""}`
										: totalMinutes > 0
											? formatDuration(totalMinutes)
											: "—"}
								</p>

								{day.blocks.length > 0 ? (
									<ul className="mt-3 flex flex-1 flex-col gap-2">
										{day.blocks.map((block) => (
											<li key={block.id}>
												<StudyBlockCard block={block} />
											</li>
										))}
									</ul>
								) : (
									<div className="mt-3 flex flex-1 items-start rounded-lg border border-dashed border-outline-variant px-2.5 py-3">
										<p className="text-xs leading-snug text-on-surface-muted">
											No blocks planned
										</p>
									</div>
								)}
							</li>
						);
					})}
				</ol>
			</section>
		</article>
	);
}
