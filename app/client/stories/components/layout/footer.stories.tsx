import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { Footer } from "../../../src/components/layout/Footer";

const meta = {
	title: "Components/Layout/Footer",
	component: Footer,
	parameters: { layout: "fullscreen" },
	decorators: [
		(Story) => (
			<div className="bg-background pt-16">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof Footer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByText("© 2026 Study Planner. All rights reserved."),
		).toBeVisible();
		await expect(canvas.getByText("Privacy Policy")).toBeVisible();
		await expect(
			canvas.getByRole("link", { name: /GitHub repository/ }),
		).toBeVisible();
		await expect(
			canvas.getByRole("link", { name: /GitHub repository/ }),
		).toHaveAttribute("target", "_blank");
	},
};
