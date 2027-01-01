import type { DashboardFocusBlock } from "@study-planner/shared/schema/dashboard";
import { formatDuration } from "./duration";
import { FocusBlockSlice } from "./FocusBlockSlice";

export function BlockTimeline({
	focusBlocks,
	className = "",
}: {
	focusBlocks: DashboardFocusBlock[];
	className?: string;
}) {
	const focusTotal = focusBlocks
		.filter((block) => block.kind === "focus")
		.reduce((sum, block) => sum + block.minutes, 0);
	const breakTotal = focusBlocks
		.filter((block) => block.kind === "break")
		.reduce((sum, block) => sum + block.minutes, 0);
	const focusCount = focusBlocks.filter(
		(block) => block.kind === "focus",
	).length;

	return (
		<article
			className={`h-full rounded-3xl border border-outline bg-white p-5 shadow-[0_1px_3px_rgba(11,13,26,0.07)] sm:p-6 ${className}`}
		>
			<div>
				<h2 className="font-heading text-lg font-semibold text-on-surface">
					Focus blocks that fit
				</h2>
				<p className="mt-1 text-sm text-on-surface-muted">
					{focusBlocks.length === 0
						? "Planned sessions split into focus and break rhythm will appear here."
						: `${formatDuration(focusTotal)} of focus in ${focusCount} ${focusCount === 1 ? "block" : "blocks"}, with ${formatDuration(breakTotal)} of breaks.`}
				</p>
			</div>

			{focusBlocks.length > 0 ? (
				<>
					<ul
						aria-label="Focus and break sequence"
						className="mt-5 flex items-stretch gap-1.5"
					>
						{focusBlocks.map((block) => (
							<FocusBlockSlice key={block.id} block={block} />
						))}
					</ul>
					<div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs tabular-nums text-on-surface-muted">
						<span>{`Focus ${formatDuration(focusTotal)}`}</span>
						<span>{`Breaks ${formatDuration(breakTotal)}`}</span>
						<span>{`${focusBlocks.length} segments`}</span>
					</div>
				</>
			) : (
				<div className="mt-5 rounded-xl border border-dashed border-outline-variant px-4 py-6">
					<p className="text-sm text-on-surface-muted">
						No focus blocks yet. Plan a study session and its focus and break
						rhythm will appear here.
					</p>
				</div>
			)}
		</article>
	);
}
