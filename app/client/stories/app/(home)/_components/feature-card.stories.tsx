import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { FileText } from "lucide-react";
import { expect, within } from "storybook/test";
import { FeatureCard } from "../../../../src/app/(home)/_components/FeatureCard";

const meta = {
	title: "Pages/Home/Components/FeatureCard",
	component: FeatureCard,
	args: {
		icon: FileText,
		title: "Course PDFs",
		description:
			"Drop in syllabi, lecture notes or slide decks. Study Planner extracts the course and its topics for you.",
		variant: "wide",
	},
	argTypes: {
		icon: { control: false },
		variant: { control: "select", options: ["wide", "tile"] },
	},
	decorators: [
		(Story) => (
			<div className="w-[480px] bg-background p-4">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof FeatureCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Wide: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByRole("heading", { name: "Course PDFs" }),
		).toBeVisible();
	},
};

export const Tile: Story = {
	args: { variant: "tile" },
};
