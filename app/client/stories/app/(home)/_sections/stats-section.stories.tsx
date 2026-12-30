import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { StatsSection } from "../../../../../src/app/(home)/_sections/StatsSection";

const meta = {
	title: "Pages/Home/Sections/StatsSection",
	component: StatsSection,
	parameters: { layout: "fullscreen" },
} satisfies Meta<typeof StatsSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByText("90 min")).toBeVisible();
		await expect(canvas.getByText("15 min")).toBeVisible();
		await expect(canvas.getByText("PDF")).toBeVisible();
	},
};
