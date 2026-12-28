import { StatItem } from "../_components/StatItem";

const stats = [
	{
		value: "1 upload",
		label: "turns a course PDF into a structured plan",
	},
	{
		value: "90 min",
		label: "is the longest a single focus block ever gets",
	},
	{
		value: "15 min",
		label: "breaks are built in between study blocks",
	},
	{
		value: "0 tabs",
		label: "needed to figure out what to study next",
	},
];

export function StatsSection() {
	return (
		<section
			aria-label="Study Planner at a glance"
			className="pb-16 pt-2 sm:pb-20 lg:pb-24"
		>
			<div className="mx-auto w-full max-w-6xl px-5 sm:px-8 lg:px-12">
				<div className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-outline bg-outline sm:grid-cols-2 lg:grid-cols-4">
					{stats.map((stat) => (
						<StatItem key={stat.value} {...stat} />
					))}
				</div>
			</div>
		</section>
	);
}
