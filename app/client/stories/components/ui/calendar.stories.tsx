import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import type { DateRange } from "react-day-picker";
import { expect, userEvent, within } from "storybook/test";
import { Calendar } from "../../../src/components/ui/calendar";

const meta = {
	title: "Components/UI/Calendar",
	component: Calendar,
	args: {
		defaultMonth: new Date(2026, 4, 1),
	},
} satisfies Meta<typeof Calendar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SingleDate: Story = {
	render: (args) => {
		const [date, setDate] = useState<Date | undefined>(new Date(2026, 4, 12));
		return (
			<div className="flex flex-col gap-3">
				<Calendar {...args} mode="single" selected={date} onSelect={setDate} />
				<p className="text-sm">
					Selected: {date ? date.toLocaleDateString("en-US") : "none"}
				</p>
			</div>
		);
	},
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);

		await userEvent.click(
			canvas.getByRole("button", { name: /May 20th, 2026/ }),
		);
		await expect(canvas.getByText(/Selected: 5\/20\/2026/)).toBeVisible();
	},
};

export const Range: Story = {
	render: () => {
		const [range, setRange] = useState<DateRange | undefined>({
			from: new Date(2026, 4, 12),
			to: new Date(2026, 4, 16),
		});
		return (
			<Calendar
				defaultMonth={new Date(2026, 4, 1)}
				mode="range"
				selected={range}
				onSelect={setRange}
			/>
		);
	},
};

export const Multiple: Story = {
	render: () => {
		const [dates, setDates] = useState<Date[] | undefined>([
			new Date(2026, 4, 12),
			new Date(2026, 4, 14),
		]);
		return (
			<Calendar
				defaultMonth={new Date(2026, 4, 1)}
				mode="multiple"
				selected={dates}
				onSelect={setDates}
			/>
		);
	},
};
