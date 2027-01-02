import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { DashboardWeekResponse } from "@study-planner/shared/schema/dashboard";
import type { AxiosAdapter } from "axios";
import { expect, waitFor, within } from "storybook/test";
import { DashboardSection } from "../../../../src/app/(protected)/dashboard/_sections/DashboardSection";
import { QueryProvider } from "../../../../src/lib/query-provider";
import { api } from "../../../../src/library/axios";

const weekData: DashboardWeekResponse = {
	weekStart: "2026-02-02",
	weekLabel: "Week 6",
	days: [
		{
			date: "2026-02-02",
			blocks: [
				{
					id: "11111111-1111-4111-8111-111111111111",
					title: "Eigenvalues",
					minutes: 45,
					subjectName: "Linear systems",
					subjectColor: "#2b9df4",
					taskId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
					subjectId: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
				},
				{
					id: "22222222-2222-4222-8222-222222222222",
					title: "Gradient descent",
					minutes: 45,
					subjectName: "Models & data",
					subjectColor: "#25e0b8",
					taskId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
					subjectId: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
				},
			],
		},
		{
			date: "2026-02-03",
			blocks: [
				{
					id: "33333333-3333-4333-8333-333333333333",
					title: "Diagonalization",
					minutes: 45,
					subjectName: "Linear systems",
					subjectColor: "#2b9df4",
					taskId: "ffffffff-ffff-4fff-8fff-ffffffffffff",
					subjectId: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
				},
				{
					id: "44444444-4444-4444-8444-444444444444",
					title: "Newton's laws",
					minutes: 45,
					subjectName: "Physics",
					subjectColor: "#ff7a18",
					taskId: "12121212-1212-4121-8121-121212121212",
					subjectId: "34343434-3434-4343-8343-343434343434",
				},
			],
		},
		{
			date: "2026-02-04",
			blocks: [
				{
					id: "55555555-5555-4555-8555-555555555555",
					title: "SQL joins",
					minutes: 60,
					subjectName: "Databases",
					subjectColor: "#6d5cff",
					taskId: "56565656-5656-4565-8565-565656565656",
					subjectId: "78787878-7878-4787-8787-787878787878",
				},
				{
					id: "66666666-6666-4666-8666-666666666666",
					title: "Linear regression",
					minutes: 45,
					subjectName: "Models & data",
					subjectColor: "#25e0b8",
					taskId: "90909090-9090-4909-8909-909090909090",
					subjectId: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
				},
			],
		},
		{
			date: "2026-02-05",
			blocks: [
				{
					id: "77777777-7777-4777-8777-777777777777",
					title: "Energy conservation",
					minutes: 45,
					subjectName: "Physics",
					subjectColor: "#ff7a18",
					taskId: "11112222-1111-4111-8111-111122222222",
					subjectId: "34343434-3434-4343-8343-343434343434",
				},
				{
					id: "88888888-8888-4888-8888-888888888888",
					title: "Vector spaces",
					minutes: 45,
					subjectName: "Linear systems",
					subjectColor: "#2b9df4",
					taskId: "33334444-3333-4333-8333-333344444444",
					subjectId: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
				},
			],
		},
		{
			date: "2026-02-06",
			blocks: [
				{
					id: "99999999-9999-4999-8999-999999999999",
					title: "Probability",
					minutes: 45,
					subjectName: "Databases",
					subjectColor: "#6d5cff",
					taskId: "55556666-5555-4555-8555-555566666666",
					subjectId: "78787878-7878-4787-8787-787878787878",
				},
				{
					id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
					title: "Weekly review",
					minutes: 45,
					subjectName: "Linear systems",
					subjectColor: "#2b9df4",
					taskId: "77778888-7777-4777-8777-777788888888",
					subjectId: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
				},
			],
		},
	],
	topicGroups: [
		{
			id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
			label: "Linear systems",
			color: "#2b9df4",
			topics: [
				{ id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", title: "Eigenvalues" },
				{
					id: "ffffffff-ffff-4fff-8fff-ffffffffffff",
					title: "Diagonalization",
				},
				{ id: "99990000-9999-4999-8999-999900000000", title: "PCA" },
				{ id: "11110000-1111-4111-8111-111100000000", title: "Quantum states" },
			],
		},
		{
			id: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
			label: "Models & data",
			color: "#25e0b8",
			topics: [
				{
					id: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
					title: "Gradient descent",
				},
				{
					id: "90909090-9090-4909-8909-909090909090",
					title: "Linear regression",
				},
				{ id: "22220000-2222-4222-8222-222200000000", title: "Covariance" },
			],
		},
	],
	focusBlocks: [
		{ id: "focus-1", kind: "focus", minutes: 45 },
		{ id: "break-1", kind: "break", minutes: 15 },
		{ id: "focus-2", kind: "focus", minutes: 45 },
	],
};

// The route's default-exported page is an async Server Component (it calls
// requireSession()), so the story renders its client section directly. This
// story previously mocked the hook module with `vi` from vitest, but importing
// vitest in the browser bundle breaks storybook/test's expect ("Cannot read
// properties of undefined (reading 'customEqualityTesters')"), so HTTP is
// stubbed at the shared Axios adapter instead: the hook runs for real, but no
// request ever leaves the browser.
// Installed by the meta decorator on every render: assigning the shared
// Axios adapter at module scope lets whichever story module loads last
// win for every story, so another page's adapter would reject this
// story's requests.
const storyAdapter: AxiosAdapter = async (config) => {
	const url = config.url ?? "";
	if (url.endsWith("/dashboard/week")) {
		return {
			data: weekData,
			status: 200,
			statusText: "OK",
			headers: {},
			config,
		};
	}
	throw new Error(
		`Unhandled API request in Dashboard story: ${config.method} ${url}`,
	);
};

const meta = {
	title: "Pages/Dashboard",
	component: DashboardSection,
	parameters: {
		layout: "fullscreen",
		nextjs: {
			appDirectory: true,
		},
	},
	decorators: [
		(Story) => {
			api.defaults.adapter = storyAdapter;
			return (
				<QueryProvider>
					<Story />
				</QueryProvider>
			);
		},
	],
} satisfies Meta<typeof DashboardSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);

		await waitFor(() => {
			expect(
				canvas.getByRole("heading", { name: "Your week, balanced" }),
			).toBeVisible();
		});
		await expect(canvas.getByText("Week 6")).toBeVisible();
		// Once as a Monday study block and once as a topic chip.
		await expect(canvas.getAllByText("Eigenvalues")).toHaveLength(2);
		await expect(canvas.getAllByText("45 min").length).toBeGreaterThan(0);

		await expect(
			canvas.getByRole("heading", { name: "Related topics, grouped" }),
		).toBeVisible();
		await expect(canvas.getByText("Diagonalization")).toBeVisible();
		await expect(canvas.getByText("Covariance")).toBeVisible();

		await expect(
			canvas.getByRole("heading", { name: "Focus blocks that fit" }),
		).toBeVisible();
		await expect(canvas.getAllByText("45 min focus")).toHaveLength(2);
		await expect(canvas.getByText("15m break")).toBeVisible();
	},
};
