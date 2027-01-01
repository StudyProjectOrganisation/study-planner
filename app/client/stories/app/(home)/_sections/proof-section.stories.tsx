import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { ProofSection } from "../../../../src/app/(home)/_sections/ProofSection";

const meta = {
	title: "Pages/Home/Sections/ProofSection",
	component: ProofSection,
	parameters: { layout: "fullscreen" },
} satisfies Meta<typeof ProofSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByRole("heading", { name: "Every course, in one calm plan" }),
		).toBeVisible();
		await expect(canvas.getByText(/Extracts the topics/)).toBeVisible();
	},
};
