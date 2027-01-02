import type { DashboardWeekBlock } from "@study-planner/shared/schema/dashboard";
import { Clock } from "lucide-react";
import Link from "next/link";

export function StudyBlockCard({ block }: { block: DashboardWeekBlock }) {
	return (
		<div className="rounded-lg border border-outline bg-white p-2.5 transition-shadow duration-150 hover:shadow-[0_4px_12px_rgba(11,13,26,0.08)]">
			<p className="flex min-w-0 items-center gap-1.5">
				<span
					aria-hidden="true"
					className="size-2.5 shrink-0 rounded-[4px]"
					style={{ backgroundColor: block.subjectColor }}
				/>
				<Link
					href={`/courses/${block.subjectId}`}
					className="truncate rounded-sm text-[11px] font-medium uppercase tracking-[0.06em] text-on-surface-muted transition-colors duration-150 hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
				>
					{block.subjectName}
				</Link>
			</p>
			<p className="mt-1.5 text-[13px] font-medium leading-snug text-on-surface">
				<Link
					href={`/topics/${block.taskId}`}
					className="rounded-sm transition-colors duration-150 hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
				>
					{block.title}
				</Link>
			</p>
			<p className="mt-1.5 flex items-center gap-1 text-xs tabular-nums text-on-surface-muted">
				<Clock aria-hidden="true" className="size-3.5 shrink-0" />
				{`${block.minutes} min`}
			</p>
		</div>
	);
}
