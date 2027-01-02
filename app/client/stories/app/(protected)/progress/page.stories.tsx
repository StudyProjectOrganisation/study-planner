import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { ProgressResponse } from "@study-planner/shared/schema/progress";
import type { AxiosAdapter } from "axios";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { ProgressSection } from "../../../../src/app/(protected)/progress/_sections/ProgressSection";
import { QueryProvider } from "../../../../src/lib/query-provider";
import { api } from "../../../../src/library/axios";

const progress: ProgressResponse = {
	hasCourses: true,
	totalTopics: 3,
	doneTopics: 1,
	inProgressTopics: 1,
	todoTopics: 1,
	percent: 33,
	doneEstimatedMinutes: 45,
	studiedMinutes: 45,
	plannedSessionMinutes: 60,
	sessionCount: 1,
	courses: [
		{
			id: "11111111-1111-4111-8111-111111111111",
			label: "Linear Algebra",
			color: "#2b9df4",
			totalTopics: 1,
			doneTopics: 1,
			inProgressTopics: 0,
			percent: 100,
			estimatedMinutes: 45,
			studiedMinutes: 0,
		},
		{
			id: "22222222-2222-4222-8222-222222222222",
			label: "Physics",
			color: "#ff7a18",
			totalTopics: 2,
			doneTopics: 0,
			inProgressTopics: 1,
			percent: 0,
			estimatedMinutes: 90,
			studiedMinutes: 45,
		},
	],
	recentCompleted: [
		{
			id: "33333333-3333-4333-8333-333333333333",
			title: "Eigenvalues",
			subjectName: "Linear Algebra",
			completedAt: "2026-01-20T09:00:00.000Z",
		},
	],
	overdueTopics: [
		{
			id: "55555555-5555-4555-8555-555555555555",
			title: "Determinants",
			subjectName: "Physics",
			dueAt: "2020-01-05T09:00:00.000Z",
		},
	],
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

	if (url.endsWith("/progress") && method === "get") {
		return {
			data: progress,
			status: 200,
			statusText: "OK",
			headers: {},
			config,
		};
	}

	throw new Error(`Unhandled API request in Progress story: ${method} ${url}`);
};

const meta = {
	title: "Pages/Progress",
	component: ProgressSection,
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
} satisfies Meta<typeof ProgressSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);

		await expect(
			canvas.getByRole("heading", { name: "Progress" }),
		).toBeVisible();

		await waitFor(() => {
			expect(canvas.getByText("Eigenvalues")).toBeVisible();
		});
		await expect(canvas.getByText("33%")).toBeVisible();
		await expect(
			canvas.getByText(/1 of 3 topics done · 33% · 45 min studied/),
		).toBeVisible();

		const overallBar = canvas.getByRole("progressbar", {
			name: "Overall completion",
		});
		await expect(overallBar.getAttribute("aria-valuenow")).toBe("33");

		await expect(
			canvas.getByText(/Completed 20 Jan 2026 · Linear Algebra/),
		).toBeVisible();
		await expect(canvas.getByText(/Due 5 Jan 2020 · Physics/)).toBeVisible();

		// Charts: the status donut, its legend, and the per-course time panel.
		await expect(canvas.getByText("Still to do")).toBeVisible();
		await expect(
			canvas.getByRole("heading", { name: "Time by course" }),
		).toBeVisible();
		await expect(canvas.getByText("Estimated")).toBeVisible();
		await expect(canvas.getByText("Studied")).toBeVisible();
		await expect(
			canvasElement.querySelectorAll('[data-slot="chart"]').length,
		).toBe(2);

		// Default by-course order is most progress first.
		const courseHeadings = () =>
			canvas
				.getAllByRole("heading", { level: 3 })
				.map((heading) => heading.textContent);
		await expect(courseHeadings()[0]).toBe("Linear Algebra");

		// Sorting by most topics puts Physics (2 topics) first.
		await userEvent.selectOptions(
			canvas.getByLabelText("Sort courses"),
			"topics",
		);
		await expect(courseHeadings()[0]).toBe("Physics");
	},
};
