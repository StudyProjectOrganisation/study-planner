"use client";

import { motion } from "framer-motion";
import { CalendarDays } from "lucide-react";
import { cn } from "@/lib/cn";

const week = [
	{
		day: "Mon",
		date: "11",
		blocks: [
			{ title: "Eigenvalues", minutes: 45, dotColor: "bg-primary" },
			{ title: "Gradient descent", minutes: 45, dotColor: "bg-highlight-teal" },
		],
	},
	{
		day: "Tue",
		date: "12",
		blocks: [
			{ title: "Diagonalization", minutes: 45, dotColor: "bg-primary" },
			{ title: "Newton's laws", minutes: 45, dotColor: "bg-highlight-orange" },
		],
	},
	{
		day: "Wed",
		date: "13",
		blocks: [
			{ title: "SQL joins", minutes: 60, dotColor: "bg-accent-purple" },
			{
				title: "Linear regression",
				minutes: 45,
				dotColor: "bg-highlight-teal",
			},
		],
	},
	{
		day: "Thu",
		date: "14",
		blocks: [
			{
				title: "Energy conservation",
				minutes: 45,
				dotColor: "bg-highlight-orange",
			},
			{ title: "Vector spaces", minutes: 45, dotColor: "bg-primary" },
		],
	},
	{
		day: "Fri",
		date: "15",
		blocks: [
			{ title: "Probability", minutes: 45, dotColor: "bg-accent-purple" },
			{ title: "Weekly review", minutes: 45, dotColor: "bg-primary" },
		],
	},
];

export function WeekBoard() {
	return (
		<motion.article
			className="flex h-full min-w-0 flex-col rounded-[24px] bg-white p-4 shadow-[0_1px_3px_rgba(11,13,26,0.07)] sm:p-6"
			initial={{ opacity: 0, y: 24 }}
			whileInView={{ opacity: 1, y: 0 }}
			viewport={{ once: true, margin: "-60px" }}
			transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
		>
			<div className="flex items-start justify-between gap-4">
				<div>
					<h3 className="text-lg font-semibold text-on-surface">
						Your week, balanced
					</h3>
					<p className="mt-1 text-sm text-on-surface-muted">
						Study blocks spread evenly across five days.
					</p>
				</div>
				<span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-surface-container-low px-2.5 py-1 text-xs text-on-surface-muted">
					<CalendarDays aria-hidden="true" className="size-3.5" />
					Week 6
				</span>
			</div>

			<div className="mt-5 rounded-[20px] bg-background p-3 sm:overflow-x-auto sm:p-5">
				<div className="grid gap-3 sm:min-w-[520px] sm:grid-cols-5 sm:gap-2.5">
					{week.map((day) => (
						<div key={day.day} className="flex flex-row gap-2 sm:flex-col">
							<div className="flex w-11 shrink-0 flex-col items-start justify-center gap-0.5 px-0.5 sm:w-auto sm:flex-row sm:items-baseline sm:justify-between sm:gap-2">
								<span className="text-xs font-medium text-on-surface">
									{day.day}
								</span>
								<span className="text-xs text-on-surface-muted">
									{day.date}
								</span>
							</div>
							<div className="flex min-h-0 flex-1 flex-row gap-2 rounded-2xl bg-white p-2 shadow-[0_1px_2px_rgba(11,13,26,0.05)] sm:min-h-[140px] sm:flex-col">
								{day.blocks.map((block) => (
									<div
										key={block.title}
										className="flex-1 rounded-xl bg-background p-2 sm:flex-none"
									>
										<span
											aria-hidden="true"
											className={cn(
												"mb-1.5 block h-1 w-5 rounded-full",
												block.dotColor,
											)}
										/>
										<p className="text-xs font-medium leading-tight text-on-surface">
											{block.title}
										</p>
										<p className="mt-1 text-xs text-on-surface-muted">
											{block.minutes} min
										</p>
									</div>
								))}
							</div>
						</div>
					))}
				</div>
			</div>
		</motion.article>
	);
}
