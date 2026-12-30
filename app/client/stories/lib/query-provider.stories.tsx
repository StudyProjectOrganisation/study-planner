import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { expect, within } from "storybook/test";
import { QueryProvider } from "../../src/lib/query-provider";

function QueryDemo() {
	const client = useQueryClient();
	const { data } = useQuery({
		queryKey: ["storybook-greeting"],
		queryFn: async () => "Greetings from React Query",
		staleTime: 60 * 1000,
	});

	return (
		<div className="flex flex-col gap-2 text-sm">
			<p>{data ?? "Loading…"}</p>
			<p>Query cache entries: {client.getQueryCache().getAll().length}</p>
		</div>
	);
}

const meta = {
	title: "Lib/QueryProvider",
	component: QueryProvider,
	args: {
		children: <QueryDemo />,
	},
	render: () => (
		<QueryProvider>
			<QueryDemo />
		</QueryProvider>
	),
} satisfies Meta<typeof QueryProvider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		// The demo query resolves asynchronously, so wait for the data
		// instead of querying the pending ("Loading…") state.
		await expect(
			await canvas.findByText("Greetings from React Query"),
		).toBeVisible();
		await expect(canvas.getByText(/Query cache entries:/)).toBeVisible();
	},
};
