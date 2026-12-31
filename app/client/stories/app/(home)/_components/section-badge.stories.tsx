import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { SectionBadge } from "../../../../src/app/(home)/_components/SectionBadge";

const meta = {
	title: "Pages/Home/Components/SectionBadge",
	component: SectionBadge,
	args: { children: "FAQs", variant: "blue" },
	argTypes: {
		variant: { control: "select", options: ["blue", "outlineLight"] },
	},
	decorators: [
		(Story) => (
			<div className="bg-[linear-gradient(118deg,var(--primary),var(--accent-purple))] p-6">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof SectionBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByText("FAQs")).toBeVisible();
	},
};

export const OnGradient: Story = {
	args: { variant: "outlineLight", children: "Features" },
};
