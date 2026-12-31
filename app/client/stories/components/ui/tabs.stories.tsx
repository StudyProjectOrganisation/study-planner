import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import {
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from "../../../src/components/ui/tabs";

const meta = {
	title: "Components/UI/Tabs",
	component: Tabs,
	args: {
		defaultValue: "overview",
	},
	argTypes: {
		orientation: { control: "select", options: ["horizontal", "vertical"] },
	},
	render: (args) => (
		<Tabs {...args} className="w-96">
			<TabsList>
				<TabsTrigger value="overview">Overview</TabsTrigger>
				<TabsTrigger value="topics">Topics</TabsTrigger>
				<TabsTrigger value="schedule">Schedule</TabsTrigger>
			</TabsList>
			<TabsContent value="overview">
				Eighteen topics estimated at 6h 45m across five days.
			</TabsContent>
			<TabsContent value="topics">
				Eigenvalues, gradient descent, SQL joins and more.
			</TabsContent>
			<TabsContent value="schedule">
				45 minute focus blocks with 15 minute breaks.
			</TabsContent>
		</Tabs>
	),
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);

		await expect(canvas.getByText(/Eighteen topics/)).toBeVisible();

		await userEvent.click(canvas.getByRole("tab", { name: "Topics" }));
		await expect(canvas.getByText(/Eigenvalues/)).toBeVisible();

		await userEvent.click(canvas.getByRole("tab", { name: "Schedule" }));
		await expect(canvas.getByText(/45 minute focus blocks/)).toBeVisible();
	},
};

export const LineVariant: Story = {
	args: { defaultValue: "overview" },
	render: (args) => (
		<Tabs {...args} className="w-96">
			<TabsList variant="line">
				<TabsTrigger value="overview">Overview</TabsTrigger>
				<TabsTrigger value="topics">Topics</TabsTrigger>
			</TabsList>
			<TabsContent value="overview">Line variant overview panel.</TabsContent>
			<TabsContent value="topics">Line variant topics panel.</TabsContent>
		</Tabs>
	),
};

export const Vertical: Story = {
	args: { orientation: "vertical", defaultValue: "overview" },
};
