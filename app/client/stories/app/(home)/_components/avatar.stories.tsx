import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { Avatar } from "../../../../src/app/(home)/_components/Avatar";

const meta = {
	title: "Pages/Home/Components/Avatar",
	component: Avatar,
	args: { name: "Amara Chen", tone: 0 },
	argTypes: { tone: { control: { type: "number", min: 0, max: 4 } } },
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByText("AC")).toBeVisible();
	},
};

export const Tones: Story = {
	render: () => (
		<div className="flex gap-2">
			{[0, 1, 2, 3, 4].map((tone) => (
				<Avatar key={tone} name="Amara Chen" tone={tone} />
			))}
		</div>
	),
};
