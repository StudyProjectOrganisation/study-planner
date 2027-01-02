import type { SubjectResponse } from "@study-planner/shared/schema/subject";
import type { TaskResponse } from "@study-planner/shared/schema/task";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CourseDetailSection } from "./CourseDetailSection";

const mocks = vi.hoisted(() => ({
	course: null as SubjectResponse | null,
	tasks: null as TaskResponse[] | null,
	isPending: false,
	isError: false,
	refetch: vi.fn(),
}));

vi.mock("../_hooks/courses/hook-client", () => ({
	useCourse: () => ({
		data: mocks.course,
		isPending: mocks.isPending,
		isError: mocks.isError,
		refetch: mocks.refetch,
	}),
	useTasks: () => ({
		data: mocks.tasks,
		isPending: mocks.isPending,
		isError: mocks.isError,
		refetch: mocks.refetch,
	}),
}));

const course: SubjectResponse = {
	id: "11111111-1111-4111-8111-111111111111",
	name: "Linear Algebra",
	color: "#2b9df4",
	userId: "99999999-9999-4999-8999-999999999999",
	createdAt: "2026-01-12T09:00:00.000Z",
	updatedAt: "2026-01-20T09:00:00.000Z",
};

function makeTask(
	subjectId: string,
	title: string,
	overrides: Partial<TaskResponse> = {},
): TaskResponse {
	return {
		id: `task-${title}`,
		subjectId,
		title,
		description: null,
		dueAt: null,
		priority: "MEDIUM",
		status: "TODO",
		estimatedMinutes: 45,
		completedAt: null,
		createdAt: "2026-01-12T09:00:00.000Z",
		updatedAt: "2026-01-12T09:00:00.000Z",
		...overrides,
	};
}

const tasks: TaskResponse[] = [
	makeTask(course.id, "Eigenvalues", {
		description: "Vectors that keep their direction when transformed.",
	}),
	makeTask(course.id, "PCA", {
		status: "IN_PROGRESS",
		priority: "IMPORTANT",
		estimatedMinutes: 60,
	}),
	makeTask(course.id, "Determinants", {
		status: "DONE",
		estimatedMinutes: 30,
		completedAt: "2026-01-20T09:00:00.000Z",
		dueAt: "2026-02-10T09:00:00.000Z",
	}),
	// Belongs to another course, so it must not appear here.
	makeTask("22222222-2222-4222-8222-222222222222", "Newton's laws"),
];

describe("CourseDetailSection", () => {
	beforeEach(() => {
		mocks.course = course;
		mocks.tasks = tasks;
		mocks.isPending = false;
		mocks.isError = false;
		mocks.refetch.mockReset();
	});

	it("renders the course with a stat line, detail rows and its topics linked to their details", () => {
		render(<CourseDetailSection id={course.id} />);

		expect(
			screen.getByRole("heading", { name: "Linear Algebra" }),
		).toBeTruthy();
		// One ruled stat line under the title: counts plus total planned time.
		expect(
			screen.getByText(
				"3 topics · 1 done · 1 in progress · 1 to do · 2h 15m planned",
			),
		).toBeTruthy();

		// The details list: added/updated dates and the colour swatch + hex.
		expect(screen.getByText("Added")).toBeTruthy();
		expect(screen.getByText("12 Jan 2026")).toBeTruthy();
		expect(screen.getByText("Last updated")).toBeTruthy();
		expect(screen.getByText("20 Jan 2026")).toBeTruthy();
		expect(screen.getByText("Colour")).toBeTruthy();
		expect(screen.getByText("#2b9df4")).toBeTruthy();

		expect(screen.getByText("Eigenvalues")).toBeTruthy();
		expect(screen.getByText(/Vectors that keep their direction/)).toBeTruthy();
		expect(screen.getByText(/Medium priority · 45 min planned/)).toBeTruthy();
		expect(screen.getByText(/Important priority · 1h planned/)).toBeTruthy();
		expect(
			screen.getByText(/Medium priority · 30 min planned · Due 10 Feb 2026/),
		).toBeTruthy();
		expect(screen.getByText("In progress")).toBeTruthy();
		expect(screen.queryByText(/Newton's laws/)).toBeNull();

		expect(
			screen.getByRole("link", { name: "Eigenvalues" }).getAttribute("href"),
		).toBe(`/topics/${tasks[0].id}`);
		expect(
			screen.getByRole("link", { name: "All courses" }).getAttribute("href"),
		).toBe("/courses");
	});

	it("shows a loading status while the course is pending", () => {
		mocks.isPending = true;
		render(<CourseDetailSection id={course.id} />);

		expect(screen.getByRole("status").textContent).toContain(
			"Loading this course",
		);
		expect(
			screen.queryByRole("heading", { name: "Topics in this course" }),
		).toBeNull();
	});

	it("shows an error alert and retries on click", () => {
		mocks.isError = true;
		mocks.course = null;
		render(<CourseDetailSection id={course.id} />);

		expect(screen.getByRole("alert").textContent).toContain(
			"Couldn’t load this course",
		);
		fireEvent.click(screen.getByRole("button", { name: "Try again" }));
		// Once for the course and once for its topics.
		expect(mocks.refetch).toHaveBeenCalledTimes(2);
	});

	it("shows an empty state when the course has no topics yet", () => {
		mocks.tasks = [];
		render(<CourseDetailSection id={course.id} />);

		expect(screen.getByText(/No topics yet/)).toBeTruthy();
		expect(screen.getByText("No topics in this course yet")).toBeTruthy();
		expect(
			screen.getByRole("link", { name: "Go to Topics" }).getAttribute("href"),
		).toBe("/topics");
	});
});
