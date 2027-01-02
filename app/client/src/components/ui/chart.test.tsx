import { render, screen } from "@testing-library/react";
import { Bar, BarChart, XAxis, YAxis } from "recharts";
import { describe, expect, it } from "vitest";
import { type ChartConfig, ChartContainer, ChartTooltipContent } from "./chart";

const config = {
	desktop: { label: "Desktop", color: "var(--chart-1)" },
	mobile: { label: "Mobile", color: "var(--chart-2)" },
} satisfies ChartConfig;

const data = [
	{ month: "Jan", desktop: 10, mobile: 0 },
	{ month: "Feb", desktop: 20, mobile: 5 },
];

describe("ChartContainer", () => {
	it("renders a chart slot with a generated style for the config colors", () => {
		const { container } = render(
			<ChartContainer config={config} data-testid="chart-box">
				<BarChart accessibilityLayer data={data}>
					<XAxis dataKey="month" />
					<YAxis />
					<Bar dataKey="desktop" fill="var(--color-desktop)" />
					<Bar dataKey="mobile" fill="var(--color-mobile)" />
				</BarChart>
			</ChartContainer>,
		);

		const slot = container.querySelector('[data-slot="chart"]');
		expect(slot).toBeTruthy();
		expect(slot?.getAttribute("data-chart")).toMatch(/^chart-/);
		expect(slot?.querySelector("style")?.textContent).toContain(
			"--color-desktop: var(--chart-1)",
		);
		expect(screen.getByText("Jan")).toBeTruthy();
	});

	it("renders nothing from the tooltip content when inactive", () => {
		const { container } = render(
			<ChartContainer config={config}>
				<ChartTooltipContent active={false} payload={[]} />
			</ChartContainer>,
		);

		expect(container.querySelector('[data-slot="chart"]')).toBeTruthy();
		expect(container.textContent).not.toContain("Desktop");
	});

	it("hides zero-value series in the tooltip", () => {
		const payload = [
			{
				name: "Desktop",
				value: 10,
				dataKey: "desktop",
				color: "var(--chart-1)",
				payload: { fill: "var(--chart-1)" },
			},
			{
				name: "Mobile",
				value: 0,
				dataKey: "mobile",
				color: "var(--chart-2)",
				payload: { fill: "var(--chart-2)" },
			},
		];

		const { container } = render(
			<ChartContainer config={config}>
				<ChartTooltipContent active payload={payload as never} label="Jan" />
			</ChartContainer>,
		);

		expect(container.textContent).toContain("Desktop");
		expect(container.textContent).toContain("10");
		expect(container.textContent).not.toContain("Mobile");
	});
});
