import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { TestimonialCard } from "../../../../src/app/(home)/_components/TestimonialCard";

const meta = {
	title: "Pages/Home/Components/TestimonialCard",
	component: TestimonialCard,
	args: {
		name: "Alex Morgan",
		subtitle: "Student, University of San Diego",
		rating: "5.0",
		quote:
			"Study Planner has completely changed the way I study. It helps me reduce procrastination, and I actually feel confident going into exams.",
	},
	decorators: [
		(Story) => (
			<div className="w-[380px] bg-background p-4">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof TestimonialCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByRole("heading", { name: "Alex Morgan" }),
		).toBeVisible();
		await expect(canvas.getByText("5.0")).toBeVisible();
	},
};
