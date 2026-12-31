import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { Button } from "../../../src/components/ui/button";
import {
	Card,
	CardAction,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "../../../src/components/ui/card";

const meta = {
	title: "Components/UI/Card",
	component: Card,
	args: {
		children: (
			<>
				<CardHeader>
					<CardTitle>Study plan</CardTitle>
					<CardDescription>Your week at a glance.</CardDescription>
					<CardAction>
						<Button size="sm" variant="outline">
							Edit
						</Button>
					</CardAction>
				</CardHeader>
				<CardContent>
					<p>18 topics estimated at 6h 45m, spread over five days.</p>
				</CardContent>
				<CardFooter>
					<Button size="sm">Open plan</Button>
				</CardFooter>
			</>
		),
	},
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByText("Study plan")).toBeVisible();
		await expect(canvas.getByText(/18 topics/)).toBeVisible();
		await expect(
			canvas.getByRole("button", { name: "Open plan" }),
		).toBeVisible();
	},
};

export const Small: Story = {
	args: { size: "sm" },
};
