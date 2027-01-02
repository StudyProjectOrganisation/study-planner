import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { SubjectResponse } from "@study-planner/shared/schema/subject";
import type { TaskResponse } from "@study-planner/shared/schema/task";
import type { AxiosAdapter } from "axios";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { TopicDetailSection } from "../../../../../src/app/(protected)/topics/_sections/TopicDetailSection";
import { QueryProvider } from "../../../../../src/lib/query-provider";
import { api } from "../../../../../src/library/axios";

const course: SubjectResponse = {
	id: "11111111-1111-4111-8111-111111111111",
	name: "Linear Algebra",
	color: "#2b9df4",
	userId: "99999999-9999-4999-8999-999999999999",
	createdAt: "2026-01-12T09:00:00.000Z",
	updatedAt: "2026-01-12T09:00:00.000Z",
};

const topic: TaskResponse = {
	id: "33333333-3333-4333-8333-333333333333",
	subjectId: course.id,
	title: "Eigenvalues",
	description: "Vectors that keep their direction when transformed.",
	dueAt: "2026-02-10T09:00:00.000Z",
	priority: "IMPORTANT",
	status: "IN_PROGRESS",
	estimatedMinutes: 60,
	completedAt: null,
	createdAt: "2026-01-12T09:00:00.000Z",
	updatedAt: "2026-01-20T09:00:00.000Z",
};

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

	if (url.endsWith(`/tasks/${topic.id}`) && method === "get") {
		return {
			data: topic,
			status: 200,
			statusText: "OK",
			headers: {},
			config,
		};
	}

	if (url.endsWith(`/subjects/${course.id}`) && method === "get") {
		return {
			data: course,
			status: 200,
			statusText: "OK",
			headers: {},
			config,
		};
	}

	if (url.includes(`/tasks/${topic.id}`) && method === "patch") {
		const input = JSON.parse(
			typeof config.data === "string" ? config.data : "{}",
		) as { status: TaskResponse["status"]; completedAt: string | null };
		return {
			data: { ...topic, ...input },
			status: 200,
			statusText: "OK",
			headers: {},
			config,
		};
	}

	throw new Error(
		`Unhandled API request in Topic detail story: ${method} ${url}`,
	);
};

const meta = {
	title: "Pages/Topic detail",
	component: TopicDetailSection,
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
					<Story args={{ id: topic.id }} />
				</QueryProvider>
			);
		},
	],
} satisfies Meta<typeof TopicDetailSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	args: { id: topic.id },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);

		await waitFor(() => {
			expect(
				canvas.getByRole("heading", { name: "Eigenvalues" }),
			).toBeVisible();
		});
		await expect(
			canvas.getByText("Vectors that keep their direction when transformed."),
		).toBeVisible();
		await expect(
			canvas.getByText(/Important priority · 1h planned · Due 10 Feb 2026/),
		).toBeVisible();
		await expect(canvas.getByText("10 Feb 2026")).toBeVisible();
		await expect(canvas.getByText("Not yet")).toBeVisible();
		await expect(canvas.getByLabelText("Status for Eigenvalues")).toHaveValue(
			"IN_PROGRESS",
		);
		await expect(
			canvas.getByRole("link", { name: "View course" }),
		).toHaveAttribute("href", `/courses/${course.id}`);

		// Changing the status control patches the topic.
		await userEvent.selectOptions(
			canvas.getByLabelText("Status for Eigenvalues"),
			"DONE",
		);
		await waitFor(() => {
			expect(canvas.getByLabelText("Status for Eigenvalues")).toHaveValue(
				"IN_PROGRESS",
			);
		});
	},
};
