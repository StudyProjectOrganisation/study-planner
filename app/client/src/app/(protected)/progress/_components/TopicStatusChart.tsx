"use client";

import { useReducedMotion } from "framer-motion";
import { Cell, Pie, PieChart } from "recharts";
import {
	type ChartConfig,
	ChartContainer,
	ChartTooltip,
	ChartTooltipContent,
} from "@/components/ui/chart";

type StatusDatum = {
	key: "done" | "inProgress" | "todo";
	label: string;
	topics: number;
	fill: string;
};

const chartConfig = {
	done: {
		label: "Done",
		color: "var(--chart-1)",
	},
	inProgress: {
		label: "In progress",
		color: "var(--chart-2)",
	},
	todo: {
		label: "Still to do",
		color: "var(--chart-4)",
	},
} satisfies ChartConfig;

export function TopicStatusChart({
	doneTopics,
	inProgressTopics,
	todoTopics,
	totalTopics,
	percent,
}: {
	doneTopics: number;
	inProgressTopics: number;
	todoTopics: number;
	totalTopics: number;
	percent: number;
}) {
	const reduceMotion = useReducedMotion();

	const allData: StatusDatum[] = [
		{
			key: "done",
			label: "Done",
			topics: doneTopics,
			fill: "var(--chart-1)",
		},
		{
			key: "inProgress",
			label: "In progress",
			topics: inProgressTopics,
			fill: "var(--chart-2)",
		},
		{
			key: "todo",
			label: "Still to do",
			topics: todoTopics,
			fill: "var(--chart-4)",
		},
	];
	const data = allData.filter((datum) => datum.topics > 0);

	const summary =
		`Topics by status: ${doneTopics} done, ${inProgressTopics} in progress, ` +
		`${todoTopics} still to do, out of ${totalTopics} topics. ${percent}% done.`;

	const legendItems = [
		{ label: "Done", value: doneTopics, fill: "var(--chart-1)" },
		{ label: "In progress", value: inProgressTopics, fill: "var(--chart-2)" },
		{ label: "Still to do", value: todoTopics, fill: "var(--chart-4)" },
	];

	return (
		<div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
			<figure className="w-full max-w-56 shrink-0">
				<ChartContainer
					config={chartConfig}
					className="aspect-square max-h-52 w-full"
					role="img"
					aria-label={summary}
				>
					<PieChart accessibilityLayer>
						<ChartTooltip
							content={
								<ChartTooltipContent
									hideLabel
									formatter={(value) =>
										`${value.toLocaleString()} ${
											value === 1 ? "topic" : "topics"
										}`
									}
								/>
							}
						/>
						<Pie
							data={data}
							dataKey="topics"
							nameKey="label"
							innerRadius="62%"
							outerRadius="88%"
							paddingAngle={data.length > 1 ? 2 : 0}
							strokeWidth={0}
							isAnimationActive={!reduceMotion}
							animationDuration={600}
						>
							{data.map((datum) => (
								<Cell key={datum.key} fill={datum.fill} />
							))}
						</Pie>
					</PieChart>
				</ChartContainer>
				<figcaption className="sr-only">{summary}</figcaption>
			</figure>

			<ul className="w-full min-w-0 space-y-2 text-sm">
				{legendItems.map((item) => (
					<li
						key={item.label}
						className="flex items-baseline justify-between gap-3"
					>
						<span className="flex min-w-0 items-center gap-2 text-on-surface-muted">
							<span
								aria-hidden="true"
								className="size-2.5 shrink-0 rounded-[4px]"
								style={{ backgroundColor: item.fill }}
							/>
							<span className="truncate">{item.label}</span>
						</span>
						<span className="shrink-0 font-medium tabular-nums text-on-surface">
							{item.value.toLocaleString()}
						</span>
					</li>
				))}
			</ul>
		</div>
	);
}
