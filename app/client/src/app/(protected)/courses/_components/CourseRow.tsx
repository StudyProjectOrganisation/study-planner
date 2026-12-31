import type { SubjectResponse } from "@study-planner/shared/schema/subject";
import { formatDuration } from "./duration";

const addedFormatter = new Intl.DateTimeFormat("en-GB", {
	day: "numeric",
	month: "short",
	year: "numeric",
	timeZone: "UTC",
});

function addedLabel(createdAt: string): string {
	return `Added ${addedFormatter.format(new Date(createdAt))}`;
}

function initialLabel(name: string): string {
	return name.trim().charAt(0).toUpperCase() || "?";
}

// Pick ink or white for the swatch initial by the colour's relative
// luminance; non-hex colours (legacy data) fall back to white.
function initialColor(color: string): string {
	const hex = color.trim().replace(/^#/, "");
	if (!/^[0-9a-f]{6}$/i.test(hex)) {
		return "#ffffff";
	}

	const channels = [0, 2, 4].map((start) => {
		const value = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
		return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
	});
	const luminance =
		0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];

	return luminance > 0.35 ? "#0b0d1a" : "#ffffff";
}

export type CourseStats = {
	taskCount: number;
	plannedMinutes: number;
};

export function CourseRow({
	course,
	stats,
}: {
	course: SubjectResponse;
	stats: CourseStats;
}) {
	return (
		<div className="flex min-w-0 items-center gap-3.5">
			<span
				aria-hidden="true"
				className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-outline font-heading text-lg font-semibold"
				style={{
					backgroundColor: course.color,
					color: initialColor(course.color),
				}}
			>
				{initialLabel(course.name)}
			</span>
			<div className="min-w-0 flex-1">
				<h3 className="truncate font-heading text-base font-semibold text-on-surface">
					{course.name}
				</h3>
				<p className="mt-0.5 text-sm tabular-nums text-on-surface-muted">
					{addedLabel(course.createdAt)}
				</p>
			</div>
			<div className="shrink-0 text-right">
				<p className="text-sm font-medium tabular-nums text-on-surface">
					{stats.taskCount === 1 ? "1 topic" : `${stats.taskCount} topics`}
				</p>
				<p className="mt-0.5 text-sm tabular-nums text-on-surface-muted">
					{stats.taskCount === 0
						? "No topics yet"
						: stats.plannedMinutes > 0
							? `${formatDuration(stats.plannedMinutes)} planned`
							: "No time planned"}
				</p>
			</div>
		</div>
	);
}
