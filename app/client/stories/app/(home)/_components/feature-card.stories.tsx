import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { FileText } from "lucide-react";
import { expect, within } from "storybook/test";
import {
	FeatureCard,
	FeatureRow,
} from "../../../../src/app/(home)/_components/FeatureCard";

const meta = {
	title: "Pages/Home/Components/FeatureCard",
	component: FeatureCard,
	args: {
		icon: FileText,
		title: "Reads your course PDFs",
		description:
			"Drop in a syllabus, lecture notes or slide deck. Study Planner extracts the course and its topics for you.",
		variant: "compact",
	},
	argTypes: {
		icon: { control: false },
		variant: { control: "select", options: ["compact", "featured"] },
	},
} satisfies Meta<typeof FeatureCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Compact: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByRole("heading", { name: "Reads your course PDFs" }),
		).toBeVisible();
	},
};

export const Featured: Story = {
	args: { variant: "featured" },
};

export const Row: Story = {
	args: { children: undefined },
	render: () => (
		<ul className="w-[720px] divide-y overflow-hidden rounded-lg border">
			<FeatureRow
				icon={FileText}
				title="Reads your course PDFs"
				description="Drop in a syllabus, lecture notes or slide deck. Study Planner extracts the course and its topics for you."
			/>
		</ul>
	),
};
