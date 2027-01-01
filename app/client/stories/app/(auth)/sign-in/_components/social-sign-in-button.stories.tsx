import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { SocialSignInButton } from "../../../../../src/app/(auth)/sign-in/_components/SocialSignInButton";

const meta = {
	title: "Pages/Sign-in/Components/SocialSignInButton",
	component: SocialSignInButton,
	args: {
		label: "Continue with Google",
		onClick: fn(),
		disabled: false,
	},
	decorators: [
		(Story) => (
			<div className="w-80">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof SocialSignInButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement, args }) => {
		const canvas = within(canvasElement);
		await userEvent.click(
			canvas.getByRole("button", { name: "Continue with Google" }),
		);
		await expect(args.onClick).toHaveBeenCalled();
	},
};

export const Disabled: Story = {
	args: { disabled: true },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByRole("button", { name: "Continue with Google" }),
		).toBeDisabled();
	},
};
