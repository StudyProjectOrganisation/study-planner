import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { CtaLink } from "../../../../src/app/(home)/_components/CtaLink";

const meta = {
	title: "Pages/Home/Components/CtaLink",
	component: CtaLink,
	args: {
		href: "/sign-up",
		children: "Get started",
		variant: "primary",
		size: "md",
	},
	argTypes: {
		variant: { control: "select", options: ["primary", "dark", "outline"] },
		size: { control: "select", options: ["sm", "md"] },
	},
} satisfies Meta<typeof CtaLink>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const link = canvas.getByRole("link", { name: "Get started" });
		await expect(link).toBeVisible();
		await expect(link).toHaveAttribute("href", "/sign-up");
	},
};

export const Dark: Story = {
	args: {
		variant: "dark",
		children: "See how it works",
		href: "#how-it-works",
	},
};

export const Outline: Story = {
	args: { variant: "outline", children: "Explore features", href: "#features" },
};

export const Small: Story = {
	args: { size: "sm", children: "Create plan" },
};
