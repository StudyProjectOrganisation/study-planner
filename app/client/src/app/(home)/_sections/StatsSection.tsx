import { StatItem } from "../_components/StatItem";

const limits = [
	{ value: "90 min", label: "is the longest a single focus block gets" },
	{ value: "15 min", label: "break before the next block" },
	{ value: "PDF", label: "syllabi, lecture notes and slide decks all work" },
];

export function StatsSection() {
	return (
		<section
			aria-label="How study blocks work"
			className="pb-16 pt-2 sm:pb-20 lg:pb-24"
		>
			<div className="mx-auto w-full max-w-5xl px-5 sm:px-8 lg:px-12">
				<div className="grid gap-px overflow-hidden rounded-lg border border-outline bg-outline sm:grid-cols-[1.4fr_1fr_1fr]">
					{limits.map((item) => (
						<StatItem key={item.value} {...item} />
					))}
				</div>
			</div>
		</section>
	);
}
