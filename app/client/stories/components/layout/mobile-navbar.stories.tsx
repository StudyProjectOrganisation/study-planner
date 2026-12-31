import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import { MobileMenu } from "../../../src/components/layout/MobileNavbar";

const meta = {
	title: "Components/Layout/MobileMenu",
	component: MobileMenu,
	args: {
		items: [
			{ href: "#features", label: "Features" },
			{ href: "#how-it-works", label: "How it works" },
			{ href: "#preview", label: "Preview" },
			{ href: "#faq", label: "FAQ" },
		],
	},
	parameters: { layout: "fullscreen" },
	// MobileMenu hides itself at `lg` and up (`lg:hidden` on its root),
	// so run this story at a mobile viewport where the toggle is visible.
	globals: { viewport: { value: "mobile1", isRotated: false } },
	decorators: [
		(Story) => (
			<div className="flex justify-end p-4">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof MobileMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const toggle = canvas.getByRole("button", { name: "Menu" });

		await expect(toggle).toHaveAttribute("aria-expanded", "false");

		await userEvent.click(toggle);
		await expect(toggle).toHaveAttribute("aria-expanded", "true");
		await expect(
			canvas.getByRole("navigation", { name: "Mobile" }),
		).toBeVisible();
		await expect(canvas.getByRole("link", { name: "Features" })).toBeVisible();

		await userEvent.click(canvas.getByRole("link", { name: "Features" }));
		await expect(toggle).toHaveAttribute("aria-expanded", "false");
	},
};
