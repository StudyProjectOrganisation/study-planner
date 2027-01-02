"use client";

import { useReducedMotion } from "framer-motion";
import {
	Bar,
	BarChart,
	CartesianGrid,
	Cell,
	LabelList,
	XAxis,
	YAxis,
} from "recharts";
import {
	type ChartConfig,
	ChartContainer,
	ChartLegend,
	ChartLegendContent,
	ChartTooltip,
	ChartTooltipContent,
} from "@/components/ui/chart";
import { formatDuration } from "./duration";

const chartConfig = {
	estimated: {
		label: "Estimated",
		color: "var(--chart-3)",
	},
	studied: {
		label: "Studied",
		color: "var(--chart-1)",
	},
} satisfies ChartConfig;

type CourseTimeDatum = {
	course: string;
	estimated: number;
	studied: number;
	color: string;
	fill: string;
};

export function CourseTimeChart({
	courses,
}: {
	courses: ReadonlyArray<{
		id: string;
		label: string;
		color: string;
		estimatedMinutes: number;
		studiedMinutes: number;
	}>;
}) {
	const reduceMotion = useReducedMotion();

	const data: CourseTimeDatum[] = courses.map((course) => ({
		course: course.label,
		estimated: course.estimatedMinutes,
		studied: course.studiedMinutes,
		color: course.color,
		fill: course.color,
	}));

	const summary = courses
		.map(
			(course) =>
				`${course.label}: ${formatDuration(course.estimatedMinutes)} estimated, ` +
				`${formatDuration(course.studiedMinutes)} studied`,
		)
		.join(". ");

	const chartHeight = Math.max(180, data.length * 44 + 56);

	return (
		<div>
			<ChartContainer
				config={chartConfig}
				className="w-full"
				style={{ height: chartHeight }}
				role="img"
				aria-label={`Estimated and studied time by course. ${summary}`}
			>
				<BarChart
					accessibilityLayer
					data={data}
					layout="vertical"
					margin={{ top: 4, right: 48, bottom: 0, left: 8 }}
				>
					<CartesianGrid horizontal={false} />
					<XAxis type="number" hide />
					<YAxis
						type="category"
						dataKey="course"
						tickLine={false}
						axisLine={false}
						width={110}
						tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
						tickFormatter={(value: string) =>
							value.length > 16 ? `${value.slice(0, 15)}…` : value
						}
					/>
					<ChartTooltip
						cursor={{ fill: "var(--muted)", opacity: 0.4 }}
						content={
							<ChartTooltipContent
								formatter={(value, name) => `${name}: ${formatDuration(value)}`}
							/>
						}
					/>
					<ChartLegend content={<ChartLegendContent />} />
					<Bar
						dataKey="estimated"
						name="Estimated"
						radius={4}
						maxBarSize={16}
						isAnimationActive={!reduceMotion}
						animationDuration={600}
					>
						{data.map((datum) => (
							<Cell key={datum.course} fill={datum.fill} opacity={0.45} />
						))}
						<LabelList
							dataKey="estimated"
							position="right"
							formatter={(value) =>
								formatDuration(typeof value === "number" ? value : 0)
							}
							style={{ fill: "var(--muted-foreground)", fontSize: 11 }}
						/>
					</Bar>
					<Bar
						dataKey="studied"
						name="Studied"
						radius={4}
						maxBarSize={16}
						isAnimationActive={!reduceMotion}
						animationDuration={600}
					>
						{data.map((datum) => (
							<Cell key={datum.course} fill={datum.fill} />
						))}
						<LabelList
							dataKey="studied"
							position="right"
							formatter={(value) =>
								formatDuration(typeof value === "number" ? value : 0)
							}
							style={{
								fill: "var(--foreground)",
								fontSize: 11,
								fontWeight: 600,
							}}
						/>
					</Bar>
				</BarChart>
			</ChartContainer>
			<p className="sr-only">
				Estimated and studied time by course. {summary}.
			</p>
		</div>
	);
}
