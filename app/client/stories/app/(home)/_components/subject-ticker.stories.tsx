import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { SubjectTicker } from "../../../../src/app/(home)/_components/SubjectTicker";

const meta = {
	title: "Pages/Home/Components/SubjectTicker",
	component: SubjectTicker,
	args: {
		before: ["Eigenvalues", "Gradient descent", "SQL joins"],
		pill: { label: "Any course PDF", tone: "blue" as const },
		after: ["Probability", "Regression", "Physics"],
	},
	decorators: [
		(Story) => (
			<div className="w-[720px] bg-background p-4">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof SubjectTicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByText("Any course PDF")).toBeVisible();
		await expect(canvas.getByText("Eigenvalues")).toBeVisible();
	},
};

export const OrangePill: Story = {
	args: {
		before: ["Syllabi", "Lecture notes"],
		pill: { label: "Topics extracted", tone: "orange" },
		after: ["Chapters", "Concepts"],
	},
};
