import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { StudyImageSection } from "../../../../../src/app/(auth)/sign-up/_sections/StudyImageSection";

const meta = {
	title: "Pages/Sign-up/Sections/StudyImageSection",
	component: StudyImageSection,
	parameters: { layout: "fullscreen" },
	decorators: [
		(Story) => (
			<div className="h-svh">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof StudyImageSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByText(
				"Turn any syllabus into a study plan that fits your week.",
			),
		).toBeVisible();
	},
};
