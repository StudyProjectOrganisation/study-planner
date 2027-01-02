import type { SubjectResponse } from "@study-planner/shared/schema/subject";
import type { TaskResponse } from "@study-planner/shared/schema/task";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CoursesSection } from "./CoursesSection";

const mocks = vi.hoisted(() => ({
	data: null as SubjectResponse[] | null,
	tasks: null as TaskResponse[] | null,
	isPending: false,
	isError: false,
	refetch: vi.fn(),
	mutate: vi.fn(),
	isCreatePending: false,
	isCreateError: false,
}));

vi.mock("../_hooks/courses/hook-client", () => ({
	useCourses: () => ({
		data: mocks.data,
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
	useCreateCourse: () => ({
		mutate: mocks.mutate,
		isPending: mocks.isCreatePending,
		isError: mocks.isCreateError,
	}),
}));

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

function makeTask(
	subjectId: string,
	title: string,
	estimatedMinutes: number,
): TaskResponse {
	return {
		id: `task-${title}`,
		subjectId,
		title,
		description: null,
		dueAt: null,
		priority: "MEDIUM",
		status: "TODO",
		estimatedMinutes,
		completedAt: null,
		createdAt: "2026-01-12T09:00:00.000Z",
		updatedAt: "2026-01-12T09:00:00.000Z",
	};
}

const tasks: TaskResponse[] = [
	makeTask(courses[0].id, "Eigenvalues", 45),
	makeTask(courses[0].id, "PCA", 60),
	makeTask(courses[1].id, "Newton's laws", 45),
];

describe("CoursesSection", () => {
	beforeEach(() => {
		mocks.data = null;
		mocks.tasks = tasks;
		mocks.isPending = false;
		mocks.isError = false;
		mocks.isCreatePending = false;
		mocks.isCreateError = false;
		mocks.refetch.mockReset();
		mocks.mutate.mockReset();
	});

	it("renders the course list with colour swatches and added dates", () => {
		mocks.data = courses;
		render(<CoursesSection />);

		expect(screen.getByRole("heading", { name: "Courses" })).toBeTruthy();
		expect(screen.getByRole("heading", { name: "Your courses" })).toBeTruthy();
		expect(screen.getByText("2 courses")).toBeTruthy();
		expect(screen.getByText("Linear Algebra")).toBeTruthy();
		expect(screen.getByText("Added 12 Jan 2026")).toBeTruthy();
		expect(screen.getByText("Physics")).toBeTruthy();
		expect(screen.getByText("Added 3 Feb 2026")).toBeTruthy();
		expect(screen.getByText(/2h 30m planned across 2 courses/)).toBeTruthy();
		expect(screen.getByText("2 topics")).toBeTruthy();
		expect(screen.getByText("1h 45m planned")).toBeTruthy();
		expect(screen.getByText("1 topic")).toBeTruthy();
		expect(screen.getByText("45 min planned")).toBeTruthy();
		expect(screen.getByLabelText("Search courses")).toBeTruthy();
		expect(screen.getByRole("heading", { name: "Add a course" })).toBeTruthy();
	});

	it("links each course card to its detail view", () => {
		mocks.data = courses;
		render(<CoursesSection />);

		expect(
			screen
				.getByRole("link", { name: "View details for Linear Algebra" })
				.getAttribute("href"),
		).toBe(`/courses/${courses[0].id}`);
		expect(
			screen
				.getByRole("link", { name: "View details for Physics" })
				.getAttribute("href"),
		).toBe(`/courses/${courses[1].id}`);
		expect(screen.getAllByText("View details")).toHaveLength(2);
	});

	it("filters the list by search and can clear a no-results search", () => {
		mocks.data = courses;
		render(<CoursesSection />);

		fireEvent.change(screen.getByLabelText("Search courses"), {
			target: { value: "phys" },
		});

		expect(screen.getByText("Physics")).toBeTruthy();
		expect(screen.queryByText("Linear Algebra")).toBeNull();
		expect(screen.getByText("1 of 2 courses")).toBeTruthy();

		fireEvent.change(screen.getByLabelText("Search courses"), {
			target: { value: "chemistry" },
		});

		expect(screen.getByText(/No courses match/)).toBeTruthy();
		fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
		expect(screen.getByText("Linear Algebra")).toBeTruthy();
	});

	it("shows a loading status while the courses are pending", () => {
		mocks.isPending = true;
		render(<CoursesSection />);

		expect(screen.getByRole("status").textContent).toContain(
			"Loading your courses",
		);
		expect(screen.queryByRole("heading", { name: "Your courses" })).toBeNull();
	});

	it("shows an error alert and retries on click", () => {
		mocks.isError = true;
		mocks.data = null;
		render(<CoursesSection />);

		expect(screen.getByRole("alert").textContent).toContain(
			"Couldn’t load your courses",
		);
		fireEvent.click(screen.getByRole("button", { name: "Try again" }));
		// Once for courses and once for topics.
		expect(mocks.refetch).toHaveBeenCalledTimes(2);
	});

	it("shows an empty state when there are no courses yet", () => {
		mocks.data = [];
		mocks.tasks = [];
		render(<CoursesSection />);

		expect(screen.getByText(/No courses yet/)).toBeTruthy();
		expect(screen.queryByLabelText("Search courses")).toBeNull();
		expect(screen.getByLabelText("Course name")).toBeTruthy();
	});

	it("shows a validation error on submit and does not create a course", () => {
		mocks.data = courses;
		render(<CoursesSection />);

		fireEvent.click(screen.getByRole("button", { name: "Add course" }));

		expect(screen.getByRole("alert").textContent).toContain(
			"Enter a course name.",
		);
		expect(mocks.mutate).not.toHaveBeenCalled();
	});

	it("creates a trimmed course with the selected colour on submit", () => {
		mocks.data = courses;
		render(<CoursesSection />);

		fireEvent.change(screen.getByLabelText("Course name"), {
			target: { value: "  Databases  " },
		});
		fireEvent.click(screen.getByLabelText("Orange"));
		fireEvent.click(screen.getByRole("button", { name: "Add course" }));

		expect(mocks.mutate).toHaveBeenCalledTimes(1);
		expect(mocks.mutate).toHaveBeenCalledWith(
			{ name: "Databases", color: "#ff7a18" },
			expect.objectContaining({ onSuccess: expect.any(Function) }),
		);
	});
});
