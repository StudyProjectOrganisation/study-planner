import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { Navbar } from "../../../src/components/layout/Navbar";

const meta = {
	title: "Components/Layout/Navbar",
	component: Navbar,
	parameters: { layout: "fullscreen" },
	decorators: [
		(Story) => (
			<div className="bg-page-frame p-2">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof Navbar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByRole("link", { name: /study planner/i }),
		).toBeVisible();
		await expect(
			canvas.getByRole("navigation", { name: "Primary" }),
		).toBeVisible();
		await expect(canvas.getByRole("link", { name: "Sign in" })).toBeVisible();
	},
};
