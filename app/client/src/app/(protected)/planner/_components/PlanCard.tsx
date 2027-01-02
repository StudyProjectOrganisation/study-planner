import type { PlannerPlan } from "@study-planner/shared/schema/planner";
import { CalendarRange, Check, Clock } from "lucide-react";
import { formatDuration } from "../../topics/_components/duration";

// The plan renders as an artifact card inside the assistant turn: a tinted
// header, numbered focus blocks on a quiet timeline, breaks as dividers.
export function PlanCard({
	plan,
	saved,
}: {
	plan: PlannerPlan;
	saved: boolean;
}) {
	const focusBlocks = plan.blocks.filter((block) => block.kind === "focus");
	let focusIndex = 0;

	return (
		<section
			aria-label={`Study plan: ${plan.title}`}
			className="mt-4 overflow-hidden rounded-2xl border border-outline bg-card shadow-[0_1px_3px_rgba(11,13,26,0.07)]"
		>
			<div className="flex items-start gap-3 border-b border-outline bg-surface-container-low/60 px-4 py-3.5 sm:px-5">
				<span
					aria-hidden="true"
					className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-tint text-primary"
				>
					<CalendarRange className="size-4.5" />
				</span>
				<div className="min-w-0 flex-1">
					<h3 className="truncate font-heading text-base font-semibold text-on-surface">
						{plan.title}
					</h3>
					<p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-on-surface-muted tabular-nums">
						<Clock aria-hidden="true" className="size-3.5" />
						{formatDuration(plan.totalMinutes)} total · {focusBlocks.length}{" "}
						{focusBlocks.length === 1 ? "focus block" : "focus blocks"}
					</p>
				</div>
			</div>

			<ol>
				{plan.blocks.map((block) => {
					if (block.kind === "break") {
						return (
							<li
								key={block.id}
								className="flex items-center gap-3 px-4 py-2.5 text-xs text-on-surface-muted sm:px-5"
							>
								<span
									aria-hidden="true"
									className="h-px flex-1 bg-outline-variant"
								/>
								<span>Break · {block.minutes} min</span>
								<span
									aria-hidden="true"
									className="h-px flex-1 bg-outline-variant"
								/>
							</li>
						);
					}

					focusIndex += 1;
					const step = focusIndex;
					return (
						<li
							key={block.id}
							className="flex gap-3 border-t border-outline/70 px-4 py-3.5 first:border-t-0 sm:px-5"
						>
							<span
								aria-hidden="true"
								className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-surface-container-low text-xs font-semibold tabular-nums text-on-surface"
							>
								{step}
							</span>
							<div className="min-w-0 flex-1">
								<p className="text-sm font-medium text-on-surface">
									Focus block · {formatDuration(block.minutes)}
								</p>
								<ul className="mt-1.5 space-y-1">
									{block.topics.map((topic) => (
										<li
											key={topic.title}
											className="flex items-baseline justify-between gap-3 text-sm text-on-surface-variant"
										>
											<span>{topic.title}</span>
											<span className="shrink-0 text-xs text-on-surface-muted tabular-nums">
												{topic.minutes} min
											</span>
										</li>
									))}
								</ul>
							</div>
						</li>
					);
				})}
			</ol>

			{saved ? (
				<p
					role="status"
					className="flex items-center gap-1.5 border-t border-outline bg-surface-container-low/60 px-4 py-3 text-sm font-medium text-on-surface sm:px-5"
				>
					<Check aria-hidden="true" className="size-4 text-highlight-teal" />
					Saved to your courses
				</p>
			) : null}
		</section>
	);
}
