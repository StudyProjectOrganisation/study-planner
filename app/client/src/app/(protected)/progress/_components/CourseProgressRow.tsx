import type { ProgressCourse } from "@study-planner/shared/schema/progress";
import { formatDuration } from "./duration";
import { ProgressBar } from "./ProgressBar";

export function CourseProgressRow({ progress }: { progress: ProgressCourse }) {
	const metaParts = [
		`${progress.doneTopics} of ${progress.totalTopics} done`,
		progress.inProgressTopics > 0
			? `${progress.inProgressTopics} in progress`
			: null,
		progress.estimatedMinutes > 0
			? `${formatDuration(progress.estimatedMinutes)} estimated`
			: null,
		progress.studiedMinutes > 0
			? `${formatDuration(progress.studiedMinutes)} studied`
			: null,
	].filter((part): part is string => part !== null);

	return (
		<div>
			<div className="flex flex-wrap items-baseline justify-between gap-2">
				<h3 className="flex min-w-0 items-center gap-2 font-heading text-base font-semibold text-on-surface">
					<span
						aria-hidden="true"
						className="size-2.5 shrink-0 rounded-[4px]"
						style={{ backgroundColor: progress.color }}
					/>
					<span className="truncate">{progress.label}</span>
				</h3>
				<span className="shrink-0 text-sm font-medium tabular-nums text-on-surface">
					{progress.percent}%
				</span>
			</div>
			<ProgressBar
				value={progress.percent}
				label={`${progress.label} completion`}
				color={progress.color}
				className="mt-2.5"
			/>
			<p className="mt-2 text-sm tabular-nums text-on-surface-muted">
				{metaParts.join(" · ")}
			</p>
		</div>
	);
}
