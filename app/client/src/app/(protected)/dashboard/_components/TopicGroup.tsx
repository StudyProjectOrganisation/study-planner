import type { DashboardTopicGroup } from "@study-planner/shared/schema/dashboard";
import Link from "next/link";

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
					<Link
						href={`/courses/${group.id}`}
						className="truncate rounded-sm transition-colors duration-150 hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
					>
						{group.label}
					</Link>
				</p>
				<span className="shrink-0 text-xs tabular-nums text-on-surface-muted">
					{`${group.topics.length} topics`}
				</span>
			</div>
			<ul className="mt-2.5 flex flex-wrap gap-1.5">
				{group.topics.map((topic) => (
					<li key={topic.id}>
						<Link
							href={`/topics/${topic.id}`}
							className="block rounded-md border border-outline bg-background px-2 py-1 text-xs text-on-surface transition-colors duration-150 hover:border-primary/40 hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
						>
							{topic.title}
						</Link>
					</li>
				))}
			</ul>
		</div>
	);
}
