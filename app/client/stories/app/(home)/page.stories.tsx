import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import Page from "../../../src/app/(home)/page";

const meta = {
	title: "Pages/Home",
	component: Page,
	parameters: { layout: "fullscreen" },
} satisfies Meta<typeof Page>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByRole("heading", { level: 1 })).toBeVisible();
		await expect(canvas.getByText("study plan")).toBeVisible();
		await expect(canvas.getByText("Your toolkit")).toBeVisible();
		await expect(
			canvas.getByRole("heading", { name: /Who we have helped/ }),
		).toBeVisible();
		await expect(
			canvas.getByRole("heading", { name: /Frequently asked questions/ }),
		).toBeVisible();
	},
};
