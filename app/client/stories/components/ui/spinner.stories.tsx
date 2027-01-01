import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { Spinner } from "../../../src/components/ui/spinner";

const meta = {
	title: "Components/UI/Spinner",
	component: Spinner,
} satisfies Meta<typeof Spinner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByRole("status", { name: "Loading" })).toBeVisible();
	},
};

export const Large: Story = {
	args: { className: "size-8" },
};

export const WithLabel: Story = {
	render: () => (
		<div className="flex items-center gap-2 text-sm">
			<Spinner />
			<span>Signing in…</span>
		</div>
	),
};
