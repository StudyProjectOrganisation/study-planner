import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { SubjectResponse } from "@study-planner/shared/schema/subject";
import type { TaskResponse } from "@study-planner/shared/schema/task";
import type { AxiosAdapter } from "axios";
import { expect, waitFor, within } from "storybook/test";
import { CourseDetailSection } from "../../../../../src/app/(protected)/courses/_sections/CourseDetailSection";
import { QueryProvider } from "../../../../../src/lib/query-provider";
import { api } from "../../../../../src/library/axios";

const course: SubjectResponse = {
	id: "11111111-1111-4111-8111-111111111111",
	name: "Linear Algebra",
	color: "#2b9df4",
	userId: "99999999-9999-4999-8999-999999999999",
	createdAt: "2026-01-12T09:00:00.000Z",
	updatedAt: "2026-01-20T09:00:00.000Z",
};

const tasks: TaskResponse[] = [
	{
		id: "33333333-3333-4333-8333-333333333333",
		subjectId: course.id,
		title: "Eigenvalues",
		description: "Vectors that keep their direction when transformed.",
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
		subjectId: course.id,
		title: "PCA",
		description: null,
		dueAt: null,
		priority: "IMPORTANT",
		status: "IN_PROGRESS",
		estimatedMinutes: 60,
		completedAt: null,
		createdAt: "2026-01-12T09:00:00.000Z",
		updatedAt: "2026-01-12T09:00:00.000Z",
	},
	{
		id: "55555555-5555-4555-8555-555555555555",
		subjectId: "22222222-2222-4222-8222-222222222222",
		title: "Newton's laws",
		description: null,
		dueAt: null,
		priority: "MEDIUM",
		status: "TODO",
		estimatedMinutes: 45,
		completedAt: null,
		createdAt: "2026-01-12T09:00:00.000Z",
		updatedAt: "2026-01-12T09:00:00.000Z",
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

	if (url.endsWith(`/subjects/${course.id}`) && method === "get") {
		return {
			data: course,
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

	throw new Error(
		`Unhandled API request in Course detail story: ${method} ${url}`,
	);
};

const meta = {
	title: "Pages/Course detail",
	component: CourseDetailSection,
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
					<Story args={{ id: course.id }} />
				</QueryProvider>
			);
		},
	],
} satisfies Meta<typeof CourseDetailSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	args: { id: course.id },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);

		await waitFor(() => {
			expect(
				canvas.getByRole("heading", { name: "Linear Algebra" }),
			).toBeVisible();
		});
		await expect(
			canvas.getByText(
				"2 topics · 0 done · 1 in progress · 1 to do · 1h 45m planned",
			),
		).toBeVisible();
		await expect(canvas.getByText("12 Jan 2026")).toBeVisible();
		await expect(canvas.getByText("20 Jan 2026")).toBeVisible();
		await expect(canvas.getByText("Colour")).toBeVisible();
		await expect(canvas.getByText("#2b9df4")).toBeVisible();

		await expect(
			canvas.getByRole("heading", { name: "Topics in this course" }),
		).toBeVisible();
		await expect(canvas.getByText("Eigenvalues")).toBeVisible();
		await expect(
			canvas.getByText(/Vectors that keep their direction/),
		).toBeVisible();
		await expect(canvas.getByText("PCA")).toBeVisible();
		await expect(canvas.queryByText(/Newton's laws/)).toBeNull();
		await expect(
			canvas.getByRole("link", { name: "Eigenvalues" }),
		).toHaveAttribute("href", "/topics/33333333-3333-4333-8333-333333333333");
	},
};
