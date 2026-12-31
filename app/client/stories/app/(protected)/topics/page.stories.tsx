import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { SubjectResponse } from "@study-planner/shared/schema/subject";
import type { TaskResponse } from "@study-planner/shared/schema/task";
import type { AxiosAdapter } from "axios";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { TopicsSection } from "../../../../src/app/(protected)/topics/_sections/TopicsSection";
import { QueryProvider } from "../../../../src/lib/query-provider";
import { api } from "../../../../src/library/axios";

const courses: SubjectResponse[] = [
	{
		id: "11111111-1111-4111-8111-111111111111",
		name: "Linear Algebra",
		color: "#2b9df4",
		userId: "99999999-9999-4999-8999-999999999999",
		createdAt: "2026-01-12T09:00:00.000Z",
		updatedAt: "2026-01-12T09:00:00.000Z",
	},
	{
		id: "22222222-2222-4222-8222-222222222222",
		name: "Physics",
		color: "#ff7a18",
		userId: "99999999-9999-4999-8999-999999999999",
		createdAt: "2026-02-03T09:00:00.000Z",
		updatedAt: "2026-02-03T09:00:00.000Z",
	},
];

const topics: TaskResponse[] = [
	{
		id: "33333333-3333-4333-8333-333333333333",
		subjectId: courses[0].id,
		title: "Eigenvalues",
		description: null,
		dueAt: null,
		priority: "MEDIUM",
		status: "TODO",
		estimatedMinutes: 45,
		completedAt: null,
		createdAt: "2026-01-12T09:00:00.000Z",
		updatedAt: "2026-01-12T09:00:00.000Z",
	},
	{
		id: "44444444-4444-4444-8444-444444444444",
		subjectId: courses[0].id,
		title: "Determinants",
		description: null,
		dueAt: null,
		priority: "IMPORTANT",
		status: "DONE",
		estimatedMinutes: 30,
		completedAt: "2026-01-20T09:00:00.000Z",
		createdAt: "2026-01-12T09:00:00.000Z",
		updatedAt: "2026-01-20T09:00:00.000Z",
	},
	{
		id: "55555555-5555-4555-8555-555555555555",
		subjectId: courses[1].id,
		title: "Newton's laws",
		description: null,
		dueAt: "2026-02-10T09:00:00.000Z",
		priority: "URGENT",
		status: "IN_PROGRESS",
		estimatedMinutes: 45,
		completedAt: null,
		createdAt: "2026-02-03T09:00:00.000Z",
		updatedAt: "2026-02-03T09:00:00.000Z",
	},
];

// The route's default-exported page is an async Server Component (it calls
// requireSession()), so the story renders its client section directly.
// HTTP is stubbed at the shared Axios adapter instead of mocking the hook
// module with `vi` from vitest: importing vitest in the browser bundle
// breaks storybook/test's expect ("customEqualityTesters"), whereas the
// adapter lets the hooks run for real with no request leaving the browser.
// Installed by the meta decorator on every render: assigning the shared
// Axios adapter at module scope lets whichever story module loads last
// win for every story, so another page's adapter would reject this
// story's requests.
const storyAdapter: AxiosAdapter = async (config) => {
	const url = config.url ?? "";
	const method = config.method?.toLowerCase();

	if (url.endsWith("/subjects") && method === "get") {
		return {
			data: courses,
			status: 200,
			statusText: "OK",
			headers: {},
			config,
		};
	}

	if (url.endsWith("/tasks") && method === "get") {
		return {
			data: topics,
			status: 200,
			statusText: "OK",
			headers: {},
			config,
		};
	}

	if (url.endsWith("/tasks") && method === "post") {
		const input = JSON.parse(
			typeof config.data === "string" ? config.data : "{}",
		) as {
			subjectId: string;
			title: string;
			priority: TaskResponse["priority"];
			estimatedMinutes?: number;
		};
		const created: TaskResponse = {
			id: "66666666-6666-4666-8666-666666666666",
			subjectId: input.subjectId,
			title: input.title,
			description: null,
			dueAt: null,
			priority: input.priority,
			status: "TODO",
			estimatedMinutes: input.estimatedMinutes ?? null,
			completedAt: null,
			createdAt: "2026-02-04T09:00:00.000Z",
			updatedAt: "2026-02-04T09:00:00.000Z",
		};
		return {
			data: created,
			status: 201,
			statusText: "Created",
			headers: {},
			config,
		};
	}

	if (url.includes("/tasks/") && method === "patch") {
		const input = JSON.parse(
			typeof config.data === "string" ? config.data : "{}",
		) as { status: TaskResponse["status"]; completedAt: string | null };
		const id = url.split("/tasks/")[1];
		const topic = topics.find((candidate) => candidate.id === id);
		if (!topic) {
			throw new Error(
				`Unhandled API request in Topics story: ${method} ${url}`,
			);
		}
		return {
			data: { ...topic, ...input },
			status: 200,
			statusText: "OK",
			headers: {},
			config,
		};
	}

	throw new Error(`Unhandled API request in Topics story: ${method} ${url}`);
};

const meta = {
	title: "Pages/Topics",
	component: TopicsSection,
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
} satisfies Meta<typeof TopicsSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);

		await expect(canvas.getByRole("heading", { name: "Topics" })).toBeVisible();

		await waitFor(() => {
			expect(canvas.getByText("Eigenvalues")).toBeVisible();
		});
		await expect(
			canvas.getByRole("heading", { name: "Your topics" }),
		).toBeVisible();
		await expect(canvas.getByText("3 topics")).toBeVisible();
		await expect(canvas.getByText(/1 done/)).toBeVisible();
		await expect(
			canvas.getByRole("heading", { name: "Linear Algebra" }),
		).toBeVisible();
		await expect(
			canvas.getByText(/Medium priority · 45 min planned/),
		).toBeVisible();
		await expect(
			canvas.getByText(/Urgent priority · 45 min planned · Due 10 Feb 2026/),
		).toBeVisible();
		await expect(canvas.getByLabelText("Status for Eigenvalues")).toHaveValue(
			"TODO",
		);

		await expect(
			canvas.getByRole("heading", { name: "Add a topic" }),
		).toBeVisible();
		await expect(canvas.getByLabelText("Topic title")).toBeVisible();

		// Empty submit surfaces the validation error without a request.
		await userEvent.click(canvas.getByRole("button", { name: "Add topic" }));
		await expect(canvas.getByText("Enter a topic title.")).toBeVisible();

		// The Done filter narrows the list to the completed topic only.
		await userEvent.click(canvas.getByRole("button", { name: "Done (1)" }));
		await expect(canvas.getByText("Determinants")).toBeVisible();
		await expect(canvas.queryByText("Eigenvalues")).toBeNull();

		// Back to all topics, then search filters by title.
		await userEvent.click(canvas.getByRole("button", { name: /All topics/ }));
		await userEvent.type(canvas.getByLabelText("Search topics"), "eigen");
		await expect(canvas.getByText("1 of 3 topics")).toBeVisible();
		await expect(canvas.queryByText("Determinants")).toBeNull();
	},
};
