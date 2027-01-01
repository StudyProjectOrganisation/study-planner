import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { SubjectResponse } from "@study-planner/shared/schema/subject";
import type { TaskResponse } from "@study-planner/shared/schema/task";
import type { AxiosAdapter } from "axios";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { CoursesSection } from "../../../../src/app/(protected)/courses/_sections/CoursesSection";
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

const tasks: TaskResponse[] = [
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
		title: "PCA",
		description: null,
		dueAt: null,
		priority: "MEDIUM",
		status: "IN_PROGRESS",
		estimatedMinutes: 60,
		completedAt: null,
		createdAt: "2026-01-12T09:00:00.000Z",
		updatedAt: "2026-01-12T09:00:00.000Z",
	},
	{
		id: "55555555-5555-4555-8555-555555555555",
		subjectId: courses[1].id,
		title: "Newton's laws",
		description: null,
		dueAt: null,
		priority: "IMPORTANT",
		status: "TODO",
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
			data: tasks,
			status: 200,
			statusText: "OK",
			headers: {},
			config,
		};
	}

	if (url.endsWith("/subjects") && method === "post") {
		const input = JSON.parse(
			typeof config.data === "string" ? config.data : "{}",
		) as { name: string; color: string };
		const created: SubjectResponse = {
			...input,
			id: "33333333-3333-4333-8333-333333333333",
			userId: "99999999-9999-4999-8999-999999999999",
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

	throw new Error(`Unhandled API request in Courses story: ${method} ${url}`);
};

const meta = {
	title: "Pages/Courses",
	component: CoursesSection,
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
} satisfies Meta<typeof CoursesSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);

		await expect(
			canvas.getByRole("heading", { name: "Courses" }),
		).toBeVisible();

		await waitFor(() => {
			expect(canvas.getByText("Linear Algebra")).toBeVisible();
		});
		await expect(
			canvas.getByRole("heading", { name: "Your courses" }),
		).toBeVisible();
		await expect(canvas.getByText("2 courses")).toBeVisible();
		await expect(canvas.getByText("Added 12 Jan 2026")).toBeVisible();
		await expect(canvas.getByText("Physics")).toBeVisible();
		await expect(
			canvas.getByText(/2h 30m planned across 2 courses/),
		).toBeVisible();
		await expect(canvas.getByText("2 topics")).toBeVisible();
		await expect(canvas.getByText("1h 45m planned")).toBeVisible();
		await expect(canvas.getByText("1 topic")).toBeVisible();
		await expect(canvas.getByText("45 min planned")).toBeVisible();

		await expect(
			canvas.getByRole("heading", { name: "Add a course" }),
		).toBeVisible();
		await expect(canvas.getByLabelText("Course name")).toBeVisible();

		// Empty submit surfaces the validation error without a request.
		await userEvent.click(canvas.getByRole("button", { name: "Add course" }));
		await expect(canvas.getByText("Enter a course name.")).toBeVisible();

		// Search filters the list down to a single course.
		await userEvent.type(canvas.getByLabelText("Search courses"), "phys");
		await expect(canvas.getByText("1 of 2 courses")).toBeVisible();
		await expect(canvas.queryByText("Linear Algebra")).toBeNull();
	},
};
