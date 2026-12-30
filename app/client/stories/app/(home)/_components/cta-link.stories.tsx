import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { CtaLink } from "../../../../src/app/(home)/_components/CtaLink";

const meta = {
	title: "Pages/Home/Components/CtaLink",
	component: CtaLink,
	args: {
		href: "/sign-up",
		children: "Create my study plan",
		variant: "primary",
		size: "md",
	},
	argTypes: {
		variant: { control: "select", options: ["primary", "outline", "ghost"] },
		size: { control: "select", options: ["sm", "md"] },
	},
} satisfies Meta<typeof CtaLink>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const link = canvas.getByRole("link", { name: "Create my study plan" });
		await expect(link).toBeVisible();
		await expect(link).toHaveAttribute("href", "/sign-up");
	},
};

export const Outline: Story = {
	args: { variant: "outline", children: "Explore features", href: "#features" },
};

export const GhostSmall: Story = {
	args: { variant: "ghost", size: "sm", children: "Create plan" },
};

export const Small: Story = {
	args: { size: "sm", children: "Create plan" },
};
