import type { SubjectResponse } from "@study-planner/shared/schema/subject";
import { ArrowRight, BookOpen, Clock } from "lucide-react";
import Link from "next/link";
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

// A course is a full card now, not a list row: the course colour runs as a
// bar across the top and fills the initial tile, with topic/time stats
// pinned to a footer rule so cards in a grid row align.
export function CourseRow({
	course,
	stats,
}: {
	course: SubjectResponse;
	stats: CourseStats;
}) {
	const plannedLabel =
		stats.taskCount === 0
			? "No topics yet"
			: stats.plannedMinutes > 0
				? `${formatDuration(stats.plannedMinutes)} planned`
				: "No time planned";

	return (
		<article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-outline bg-white shadow-[0_1px_3px_rgba(11,13,26,0.06)] transition-shadow duration-150 hover:shadow-[0_8px_20px_rgba(11,13,26,0.10)]">
			<span
				aria-hidden="true"
				className="h-1.5 w-full shrink-0"
				style={{ backgroundColor: course.color }}
			/>
			<div className="flex flex-1 flex-col p-5">
				<div className="flex min-w-0 items-center gap-3.5">
					<span
						aria-hidden="true"
						className="flex size-12 shrink-0 items-center justify-center rounded-2xl font-heading text-xl font-semibold shadow-[0_1px_2px_rgba(11,13,26,0.08)]"
						style={{
							backgroundColor: course.color,
							color: initialColor(course.color),
						}}
					>
						{initialLabel(course.name)}
					</span>
					<div className="min-w-0">
						<h3 className="truncate font-heading text-lg leading-tight font-semibold text-on-surface">
							{course.name}
						</h3>
						<p className="mt-1 text-sm tabular-nums text-on-surface-muted">
							{addedLabel(course.createdAt)}
						</p>
					</div>
				</div>

				<div className="mt-auto pt-5">
					<div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 border-t border-outline pt-3.5 text-sm">
						<span className="inline-flex items-center gap-1.5 font-medium tabular-nums text-on-surface">
							<BookOpen
								aria-hidden="true"
								className="size-4 shrink-0 text-on-surface-muted"
							/>
							{stats.taskCount === 1 ? "1 topic" : `${stats.taskCount} topics`}
						</span>
						<span className="inline-flex items-center gap-1.5 tabular-nums text-on-surface-muted">
							<Clock aria-hidden="true" className="size-4 shrink-0" />
							{plannedLabel}
						</span>
					</div>
					<p className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary transition-colors duration-150 group-hover:text-primary-hover">
						View details
						<ArrowRight
							aria-hidden="true"
							className="size-3.5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
						/>
					</p>
				</div>
			</div>
			{/* The whole card is the link target; the accessible name comes
			    from the course name so "View details" alone stays meaningful. */}
			<Link
				href={`/courses/${course.id}`}
				aria-label={`View details for ${course.name}`}
				className="absolute inset-0 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
			>
				<span className="sr-only">View details for {course.name}</span>
			</Link>
		</article>
	);
}
