import type { DashboardWeekBlock } from "@study-planner/shared/schema/dashboard";
import { Clock } from "lucide-react";

export function StudyBlockCard({ block }: { block: DashboardWeekBlock }) {
	return (
		<div className="rounded-lg border border-outline bg-white p-2.5">
			<p className="flex min-w-0 items-center gap-1.5">
				<span
					aria-hidden="true"
					className="size-2.5 shrink-0 rounded-[4px]"
					style={{ backgroundColor: block.subjectColor }}
				/>
				<span className="truncate text-[11px] font-medium uppercase tracking-[0.06em] text-on-surface-muted">
					{block.subjectName}
				</span>
			</p>
			<p className="mt-1.5 text-[13px] font-medium leading-snug text-on-surface">
				{block.title}
			</p>
			<p className="mt-1.5 flex items-center gap-1 text-xs tabular-nums text-on-surface-muted">
				<Clock aria-hidden="true" className="size-3.5 shrink-0" />
				{`${block.minutes} min`}
			</p>
		</div>
	);
}
