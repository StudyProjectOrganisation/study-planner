import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Skeleton } from "../../../src/components/ui/skeleton";

const meta = {
	title: "Components/UI/Skeleton",
	component: Skeleton,
	args: {
		className: "h-4 w-48",
	},
	decorators: [
		(Story) => (
			<div className="flex w-72 flex-col gap-3">
				<Story />
			</div>
		),
	],
} satisfies Meta<typeof Skeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Composition: Story = {
	args: { children: undefined },
	render: () => (
		<div className="flex w-72 flex-col gap-3">
			<Skeleton className="h-6 w-40" />
			<Skeleton className="h-4 w-full" />
			<Skeleton className="h-4 w-2/3" />
			<Skeleton className="h-24 w-full" />
		</div>
	),
};
