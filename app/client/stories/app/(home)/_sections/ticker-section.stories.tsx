import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { TickerSection } from "../../../../src/app/(home)/_sections/TickerSection";

const meta = {
	title: "Pages/Home/Sections/TickerSection",
	component: TickerSection,
	parameters: { layout: "fullscreen" },
} satisfies Meta<typeof TickerSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByText("Any course PDF")).toBeVisible();
		await expect(canvas.getByText("Topics extracted")).toBeVisible();
		await expect(canvas.getByText("A plan that fits")).toBeVisible();
	},
};
