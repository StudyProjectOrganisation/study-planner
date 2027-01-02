import type { PlannerPlan } from "@study-planner/shared/schema/planner";
import { Check } from "lucide-react";
import { formatDuration } from "../../topics/_components/duration";

export function PlanCard({
	plan,
	saved,
}: {
	plan: PlannerPlan;
	saved: boolean;
}) {
	const focusBlocks = plan.blocks.filter((block) => block.kind === "focus");

	return (
		<section
			aria-label={`Study plan: ${plan.title}`}
			className="mt-4 rounded-xl border border-outline bg-white p-4 shadow-[0_1px_3px_rgba(11,13,26,0.07)] sm:p-5"
		>
			<div className="flex flex-wrap items-baseline justify-between gap-2">
				<h3 className="font-heading text-base font-semibold text-on-surface">
					{plan.title}
				</h3>
				<p className="text-sm text-on-surface-muted tabular-nums">
					{formatDuration(plan.totalMinutes)} total · {focusBlocks.length}{" "}
					{focusBlocks.length === 1 ? "focus block" : "focus blocks"}
				</p>
			</div>

			<ol className="mt-4 space-y-3">
				{plan.blocks.map((block) =>
					block.kind === "break" ? (
						<li
							key={block.id}
							className="flex items-center gap-3 text-xs text-on-surface-muted"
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
					) : (
						<li
							key={block.id}
							className="rounded-xl border border-outline-variant bg-surface-container-low px-4 py-3"
						>
							<p className="text-sm font-medium text-on-surface">
								Focus block · {formatDuration(block.minutes)}
							</p>
							<ul className="mt-2 space-y-1.5">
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
						</li>
					),
				)}
			</ol>

			{saved ? (
				<p
					role="status"
					className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-on-surface"
				>
					<Check aria-hidden="true" className="size-4 text-highlight-teal" />
					Saved to your courses
				</p>
			) : null}
		</section>
	);
}
