import type { DashboardTopicGroup } from "@study-planner/shared/schema/dashboard";

export function TopicGroup({ group }: { group: DashboardTopicGroup }) {
	return (
		<div>
			<div className="flex items-baseline justify-between gap-3">
				<p className="flex min-w-0 items-center gap-2 text-sm font-medium text-on-surface">
					<span
						aria-hidden="true"
						className="size-2.5 shrink-0 rounded-[4px]"
						style={{ backgroundColor: group.color }}
					/>
					<span className="truncate">{group.label}</span>
				</p>
				<span className="shrink-0 text-xs tabular-nums text-on-surface-muted">
					{`${group.topics.length} topics`}
				</span>
			</div>
			<ul className="mt-2.5 flex flex-wrap gap-1.5">
				{group.topics.map((topic) => (
					<li
						key={topic}
						className="rounded-md border border-outline bg-background px-2 py-1 text-xs text-on-surface"
					>
						{topic}
					</li>
				))}
			</ul>
		</div>
	);
}
