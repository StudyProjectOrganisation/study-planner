import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import HomeLayout from "../../../src/app/(home)/layout";

const meta = {
	title: "Pages/Home/Layout",
	component: HomeLayout,
	args: {
		children: (
			<div className="px-5 py-10 text-center">Page content goes here.</div>
		),
	},
	parameters: { layout: "fullscreen" },
	render: (args) => <HomeLayout {...args} />,
} satisfies Meta<typeof HomeLayout>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByRole("navigation", { name: "Primary" }),
		).toBeVisible();
		await expect(canvas.getByText("Page content goes here.")).toBeVisible();
		await expect(
			canvas.getByText("© 2026 Study Planner. All rights reserved."),
		).toBeVisible();
	},
};
