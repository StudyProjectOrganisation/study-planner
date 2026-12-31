import type { ProgressResponse } from "@study-planner/shared/schema/progress";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ProgressSection } from "./ProgressSection";

const mocks = vi.hoisted(() => ({
	data: null as ProgressResponse | null,
	isPending: false,
	isError: false,
	refetch: vi.fn(),
}));

vi.mock("../_hooks/progress/hook-client", () => ({
	useProgress: () => ({
		data: mocks.data,
		isPending: mocks.isPending,
		isError: mocks.isError,
		refetch: mocks.refetch,
	}),
}));

const progress: ProgressResponse = {
	hasCourses: true,
	totalTopics: 4,
	doneTopics: 1,
	inProgressTopics: 1,
	todoTopics: 2,
	percent: 25,
	doneEstimatedMinutes: 45,
	studiedMinutes: 45,
	plannedSessionMinutes: 120,
	sessionCount: 2,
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
			totalTopics: 3,
			doneTopics: 0,
			inProgressTopics: 1,
			percent: 0,
			estimatedMinutes: 135,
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

describe("ProgressSection", () => {
	beforeEach(() => {
		mocks.data = progress;
		mocks.isPending = false;
		mocks.isError = false;
		mocks.refetch.mockReset();
	});

	it("renders overall completion, per-course progress, recent and overdue topics", () => {
		render(<ProgressSection />);

		expect(screen.getByRole("heading", { name: "Progress" })).toBeTruthy();
		expect(screen.getByText("25%")).toBeTruthy();
		expect(
			screen.getByText(/1 of 4 topics done · 25% · 45 min studied/),
		).toBeTruthy();

		const overallBar = screen.getByRole("progressbar", {
			name: "Overall completion",
		});
		expect(overallBar.getAttribute("aria-valuenow")).toBe("25");

		// Stat rows derived from the fixture.
		expect(screen.getByText("Topics completed")).toBeTruthy();
		expect(screen.getByText("1 of 4")).toBeTruthy();
		expect(screen.getByText("Estimated time in completed topics")).toBeTruthy();
		// Estimated-in-completed and studied time are both 45 min here.
		expect(screen.getAllByText("45 min")).toHaveLength(2);
		expect(screen.getByText("Planned session time")).toBeTruthy();
		expect(screen.getByText("2h")).toBeTruthy();
		expect(screen.getByText("Studied time")).toBeTruthy();

		// Recently completed lists the done topic with its date and course.
		expect(screen.getByText("Eigenvalues")).toBeTruthy();
		expect(
			screen.getByText(/Completed 20 Jan 2026 · Linear Algebra/),
		).toBeTruthy();

		// The overdue panel only contains the past-due topic.
		expect(screen.getByText(/Due 5 Jan 2020 · Physics/)).toBeTruthy();
		const overduePanel = screen
			.getByRole("heading", { name: "Overdue" })
			.closest("article");
		expect(overduePanel?.textContent).toContain("Determinants");

		// Per-course bars: Linear Algebra is fully done, Physics has none done.
		const linearBar = screen.getByRole("progressbar", {
			name: "Linear Algebra completion",
		});
		expect(linearBar.getAttribute("aria-valuenow")).toBe("100");
		expect(screen.getByText(/1 of 1 done · 45 min estimated/)).toBeTruthy();
		expect(
			screen.getByText(
				/0 of 3 done · 1 in progress · 2h 15m estimated · 45 min studied/,
			),
		).toBeTruthy();
	});

	it("sorts the by-course list by the selected order", () => {
		render(<ProgressSection />);

		const headings = () =>
			screen
				.getAllByRole("heading", { level: 3 })
				.map((heading) => heading.textContent);
		// Default is most progress: Linear Algebra (100%) before Physics (0%).
		expect(headings()).toEqual(["Linear Algebra", "Physics"]);

		fireEvent.change(screen.getByLabelText("Sort courses"), {
			target: { value: "topics" },
		});
		expect(headings()).toEqual(["Physics", "Linear Algebra"]);
	});

	it("shows a loading status while the data is pending", () => {
		mocks.isPending = true;
		render(<ProgressSection />);

		expect(screen.getByRole("status").textContent).toContain(
			"Loading your progress",
		);
		expect(screen.queryByRole("heading", { name: "Overall" })).toBeNull();
	});

	it("shows an error alert and retries on click", () => {
		mocks.isError = true;
		mocks.data = null;
		render(<ProgressSection />);

		expect(screen.getByRole("alert").textContent).toContain(
			"Couldn’t load your progress",
		);
		fireEvent.click(screen.getByRole("button", { name: "Try again" }));
		expect(mocks.refetch).toHaveBeenCalledTimes(1);
	});

	it("shows an empty state when there are no courses yet", () => {
		mocks.data = {
			...progress,
			hasCourses: false,
			totalTopics: 0,
			courses: [],
			recentCompleted: [],
			overdueTopics: [],
		};
		render(<ProgressSection />);

		expect(screen.getByText(/No courses yet/)).toBeTruthy();
		expect(screen.getByRole("link", { name: "Go to Courses" })).toBeTruthy();
	});

	it("shows an empty state when there are courses but no topics", () => {
		mocks.data = {
			...progress,
			totalTopics: 0,
			doneTopics: 0,
			percent: 0,
			courses: [],
		};
		render(<ProgressSection />);

		expect(screen.getByText(/No topics yet/)).toBeTruthy();
		expect(screen.getByRole("link", { name: "Go to Topics" })).toBeTruthy();
		expect(screen.queryByRole("heading", { name: "Overall" })).toBeNull();
	});
});
