import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import { FaqItem } from "../../../../src/app/(home)/_components/FaqItem";

const meta = {
	title: "Pages/Home/Components/FaqItem",
	component: FaqItem,
	args: {
		question: "What can I upload?",
		answer:
			"Course PDFs: syllabi, lecture notes and slide decks. Study Planner reads the document to find the course title and pulls out the study topics it covers.",
	},
} satisfies Meta<typeof FaqItem>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	render: (args) => (
		<div className="w-[560px]">
			<FaqItem {...args} />
		</div>
	),
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const details = canvasElement.querySelector("details");

		await expect(
			canvas.getByRole("heading", { name: "What can I upload?" }),
		).toBeVisible();
		await userEvent.click(
			canvas.getByRole("heading", { name: "What can I upload?" }),
		);
		expect(details?.hasAttribute("open")).toBe(true);
		await expect(canvas.getByText(/Course PDFs/)).toBeVisible();
	},
};
