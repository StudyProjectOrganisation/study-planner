import type { DashboardTopicGroup } from "@study-planner/shared/schema/dashboard";
import { TopicGroup } from "./TopicGroup";

export function TopicClusters({
	groups,
	className = "",
}: {
	groups: DashboardTopicGroup[];
	className?: string;
}) {
	const totalTopics = groups.reduce(
		(sum, group) => sum + group.topics.length,
		0,
	);

	return (
		<article
			className={`h-full rounded-3xl border border-outline bg-white p-5 shadow-[0_1px_3px_rgba(11,13,26,0.07)] sm:p-6 ${className}`}
		>
			<div>
				<h2 className="font-heading text-lg font-semibold text-on-surface">
					Related topics, grouped
				</h2>
				<p className="mt-1 text-sm text-on-surface-muted">
					{groups.length === 0
						? "Tasks you add to a subject will appear here as topic groups."
						: `${groups.length} ${groups.length === 1 ? "group" : "groups"} · ${totalTopics} topics across your subjects.`}
				</p>
			</div>

			{groups.length > 0 ? (
				<ul className="mt-5 divide-y divide-outline">
					{groups.map((group) => (
						<li key={group.id} className="py-4 first:pt-0 last:pb-0">
							<TopicGroup group={group} />
						</li>
					))}
				</ul>
			) : (
				<div className="mt-5 rounded-xl border border-dashed border-outline-variant px-4 py-6">
					<p className="text-sm text-on-surface-muted">
						No topics yet. Tasks you add to a subject will appear here.
					</p>
				</div>
			)}
		</article>
	);
}
