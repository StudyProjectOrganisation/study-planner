import { CalendarDays } from "lucide-react";
import { cn } from "@/lib/cn";

const week = [
	{
		day: "Mon",
		date: "11",
		blocks: [
			{ title: "Eigenvalues", minutes: 45, dotColor: "bg-primary" },
			{ title: "Gradient descent", minutes: 45, dotColor: "bg-accent-blue" },
		],
	},
	{
		day: "Tue",
		date: "12",
		blocks: [
			{ title: "Diagonalization", minutes: 45, dotColor: "bg-primary" },
			{ title: "Newton's laws", minutes: 45, dotColor: "bg-on-surface" },
		],
	},
	{
		day: "Wed",
		date: "13",
		blocks: [
			{ title: "SQL joins", minutes: 60, dotColor: "bg-outline-strong" },
			{ title: "Linear regression", minutes: 45, dotColor: "bg-accent-blue" },
		],
	},
	{
		day: "Thu",
		date: "14",
		blocks: [
			{ title: "Energy conservation", minutes: 45, dotColor: "bg-on-surface" },
			{ title: "Vector spaces", minutes: 45, dotColor: "bg-primary" },
		],
	},
	{
		day: "Fri",
		date: "15",
		blocks: [
			{ title: "Probability", minutes: 45, dotColor: "bg-outline-strong" },
			{ title: "Weekly review", minutes: 45, dotColor: "bg-primary" },
		],
	},
];

export function WeekBoard() {
	return (
		<article className="flex min-w-0 flex-col rounded-lg border border-outline bg-background p-5 sm:p-6">
			<div className="flex items-start justify-between gap-4">
				<div>
					<h3 className="type-headline-md text-on-surface">
						Your week, balanced
					</h3>
					<p className="mt-1 type-body-sm text-on-surface-muted">
						Study blocks spread evenly across five days.
					</p>
				</div>
				<span className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-outline bg-surface-container-low px-2.5 py-1 type-caption text-on-surface-muted">
					<CalendarDays aria-hidden="true" className="size-3.5" />
					Week 6
				</span>
			</div>

			<div className="mt-5 overflow-x-auto rounded-lg bg-surface-container-low p-4 sm:p-5">
				<div className="grid min-w-[520px] grid-cols-5 gap-2.5">
					{week.map((day) => (
						<div key={day.day} className="flex flex-col gap-2">
							<div className="flex items-baseline justify-between gap-2 px-0.5">
								<span className="type-caption font-medium text-on-surface">
									{day.day}
								</span>
								<span className="type-caption text-on-surface-muted">
									{day.date}
								</span>
							</div>
							<div className="flex min-h-[140px] flex-col gap-2 rounded-md border border-outline bg-background p-2">
								{day.blocks.map((block) => (
									<div
										key={block.title}
										className="rounded-sm bg-surface-container-low p-2"
									>
										<span
											aria-hidden="true"
											className={cn(
												"mb-1.5 block h-1 w-5 rounded-full",
												block.dotColor,
											)}
										/>
										<p className="type-caption font-medium leading-tight text-on-surface">
											{block.title}
										</p>
										<p className="mt-1 type-caption text-on-surface-muted">
											{block.minutes} min
										</p>
									</div>
								))}
							</div>
						</div>
					))}
				</div>
			</div>
		</article>
	);
}
