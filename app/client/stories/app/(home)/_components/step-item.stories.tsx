import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Upload } from "lucide-react";
import { expect, within } from "storybook/test";
import { StepItem } from "../../../../src/app/(home)/_components/StepItem";

const meta = {
	title: "Pages/Home/Components/StepItem",
	component: StepItem,
	args: {
		number: "01",
		icon: Upload,
		title: "Upload your materials",
		description:
			"Add the PDFs you already have, from syllabi and lecture notes to slide decks.",
		detail: "PDF in, topics out",
	},
	argTypes: { icon: { control: false } },
} satisfies Meta<typeof StepItem>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	render: (args) => (
		<ol className="w-[480px]">
			<StepItem {...args} />
		</ol>
	),
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByRole("heading", { name: "Upload your materials" }),
		).toBeVisible();
		await expect(canvas.getByText("01")).toBeVisible();
		await expect(canvas.getByText("PDF in, topics out")).toBeVisible();
	},
};
