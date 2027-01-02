import type { SubjectResponse } from "@study-planner/shared/schema/subject";
import type { TaskResponse } from "@study-planner/shared/schema/task";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { TopicsSection } from "./TopicsSection";

const mocks = vi.hoisted(() => ({
	topics: null as TaskResponse[] | null,
	courses: null as SubjectResponse[] | null,
	isPending: false,
	isError: false,
	refetch: vi.fn(),
	mutate: vi.fn(),
	isCreatePending: false,
	isCreateError: false,
	updateMutate: vi.fn(),
	isUpdatePending: false,
	isUpdateError: false,
	updateVariables: undefined as { id: string } | undefined,
}));

vi.mock("../_hooks/topics/hook-client", () => ({
	useTopics: () => ({
		data: mocks.topics,
		isPending: mocks.isPending,
		isError: mocks.isError,
		refetch: mocks.refetch,
	}),
	useCourses: () => ({
		data: mocks.courses,
		isPending: mocks.isPending,
		isError: mocks.isError,
		refetch: mocks.refetch,
	}),
	useCreateTopic: () => ({
		mutate: mocks.mutate,
		isPending: mocks.isCreatePending,
		isError: mocks.isCreateError,
	}),
	useUpdateTopicStatus: () => ({
		mutate: mocks.updateMutate,
		isPending: mocks.isUpdatePending,
		isError: mocks.isUpdateError,
		variables: mocks.updateVariables,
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

const topics: TaskResponse[] = [
	makeTask(courses[0].id, "Eigenvalues"),
	makeTask(courses[0].id, "PCA", {
		status: "IN_PROGRESS",
		priority: "IMPORTANT",
		estimatedMinutes: 60,
	}),
	makeTask(courses[0].id, "Determinants", {
		status: "DONE",
		estimatedMinutes: 30,
		completedAt: "2026-01-20T09:00:00.000Z",
	}),
	makeTask(courses[1].id, "Newton's laws", {
		priority: "URGENT",
		estimatedMinutes: 45,
		dueAt: "2026-02-10T09:00:00.000Z",
	}),
];

describe("TopicsSection", () => {
	beforeEach(() => {
		mocks.topics = topics;
		mocks.courses = courses;
		mocks.isPending = false;
		mocks.isError = false;
		mocks.isCreatePending = false;
		mocks.isCreateError = false;
		mocks.isUpdatePending = false;
		mocks.isUpdateError = false;
		mocks.updateVariables = undefined;
		mocks.refetch.mockReset();
		mocks.mutate.mockReset();
		mocks.updateMutate.mockReset();
	});

	it("renders topics grouped by course with status controls", () => {
		render(<TopicsSection />);

		expect(screen.getByRole("heading", { name: "Topics" })).toBeTruthy();
		expect(screen.getByRole("heading", { name: "Your topics" })).toBeTruthy();
		expect(screen.getByText("4 topics")).toBeTruthy();
		expect(screen.getByText(/1 done/)).toBeTruthy();
		expect(screen.getByText(/3h planned/)).toBeTruthy();
		expect(
			screen.getByRole("heading", { name: "Linear Algebra" }),
		).toBeTruthy();
		expect(screen.getByRole("heading", { name: "Physics" })).toBeTruthy();
		expect(screen.getByText("Eigenvalues")).toBeTruthy();
		expect(screen.getByText(/Medium priority · 45 min planned/)).toBeTruthy();
		expect(screen.getByText(/Important priority · 1h planned/)).toBeTruthy();
		expect(
			screen.getByText(/Urgent priority · 45 min planned · Due 10 Feb 2026/),
		).toBeTruthy();
		expect(screen.getByLabelText("Status for PCA")).toBeTruthy();
		expect(
			(screen.getByLabelText("Status for PCA") as HTMLSelectElement).value,
		).toBe("IN_PROGRESS");
		expect(screen.getByLabelText("Search topics")).toBeTruthy();
		expect(screen.getByRole("heading", { name: "Add a topic" })).toBeTruthy();
	});

	it("links each topic title to its detail view", () => {
		render(<TopicsSection />);

		expect(
			screen.getByRole("link", { name: "Eigenvalues" }).getAttribute("href"),
		).toBe(`/topics/${topics[0].id}`);
		expect(screen.getByRole("link", { name: "PCA" }).getAttribute("href")).toBe(
			`/topics/${topics[1].id}`,
		);
		expect(
			screen.getByRole("link", { name: "Newton's laws" }).getAttribute("href"),
		).toBe(`/topics/${topics[3].id}`);
	});

	it("filters by search and status, then clears back to all topics", () => {
		render(<TopicsSection />);

		fireEvent.change(screen.getByLabelText("Search topics"), {
			target: { value: "eigen" },
		});
		expect(screen.getByText("Eigenvalues")).toBeTruthy();
		expect(screen.queryByText("PCA")).toBeNull();
		expect(screen.getByText("1 of 4 topics")).toBeTruthy();

		fireEvent.change(screen.getByLabelText("Search topics"), {
			target: { value: "" },
		});
		fireEvent.click(screen.getByRole("button", { name: "Done (1)" }));
		expect(screen.getByText("Determinants")).toBeTruthy();
		expect(screen.queryByText("Eigenvalues")).toBeNull();

		fireEvent.change(screen.getByLabelText("Search topics"), {
			target: { value: "zzzz" },
		});
		expect(screen.getByText(/No topics match/)).toBeTruthy();
		fireEvent.click(
			screen.getByRole("button", { name: "Clear search and filters" }),
		);
		expect(screen.getByText("Eigenvalues")).toBeTruthy();
		expect(screen.getByText("4 topics")).toBeTruthy();
	});

	it("updates a topic status through the mutation", () => {
		render(<TopicsSection />);

		fireEvent.change(screen.getByLabelText("Status for Eigenvalues"), {
			target: { value: "DONE" },
		});

		expect(mocks.updateMutate).toHaveBeenCalledTimes(1);
		expect(mocks.updateMutate).toHaveBeenCalledWith({
			id: "task-Eigenvalues",
			status: "DONE",
		});
	});

	it("shows a loading status while the topics are pending", () => {
		mocks.isPending = true;
		render(<TopicsSection />);

		expect(screen.getByRole("status").textContent).toContain(
			"Loading your topics",
		);
		expect(screen.queryByRole("heading", { name: "Your topics" })).toBeNull();
	});

	it("shows an error alert and retries on click", () => {
		mocks.isError = true;
		mocks.topics = null;
		mocks.courses = null;
		render(<TopicsSection />);

		expect(screen.getByRole("alert").textContent).toContain(
			"Couldn’t load your topics",
		);
		fireEvent.click(screen.getByRole("button", { name: "Try again" }));
		// Once for topics and once for courses.
		expect(mocks.refetch).toHaveBeenCalledTimes(2);
	});

	it("shows an empty state when there are no courses yet", () => {
		mocks.courses = [];
		mocks.topics = [];
		render(<TopicsSection />);

		// Once in the list empty state and once in the form's course hint.
		expect(screen.getAllByText(/No courses yet/)).toHaveLength(2);
		// The list empty state and the form hint both link to Courses.
		expect(screen.getAllByRole("link", { name: "Go to Courses" })).toHaveLength(
			2,
		);
		expect(screen.getByLabelText("Topic title")).toBeTruthy();
		expect(
			(
				screen.getByRole("button", {
					name: "Add topic",
				}) as HTMLButtonElement
			).disabled,
		).toBe(true);
	});

	it("shows an empty state when there are courses but no topics", () => {
		mocks.topics = [];
		render(<TopicsSection />);

		expect(screen.getByText(/No topics yet/)).toBeTruthy();
	});

	it("shows validation errors on submit and does not create a topic", () => {
		render(<TopicsSection />);

		fireEvent.click(screen.getByRole("button", { name: "Add topic" }));

		expect(screen.getByRole("alert").textContent).toContain(
			"Enter a topic title.",
		);
		expect(mocks.mutate).not.toHaveBeenCalled();
	});

	it("creates a topic with the selected course, priority and minutes", () => {
		render(<TopicsSection />);

		fireEvent.change(screen.getByLabelText("Topic title"), {
			target: { value: "  Rank  " },
		});
		fireEvent.change(screen.getByLabelText("Course"), {
			target: { value: courses[1].id },
		});
		fireEvent.change(screen.getByLabelText(/Estimated minutes/), {
			target: { value: "30" },
		});
		fireEvent.change(screen.getByLabelText("Priority"), {
			target: { value: "IMPORTANT" },
		});
		fireEvent.click(screen.getByRole("button", { name: "Add topic" }));

		expect(mocks.mutate).toHaveBeenCalledTimes(1);
		expect(mocks.mutate).toHaveBeenCalledWith(
			{
				subjectId: courses[1].id,
				title: "Rank",
				priority: "IMPORTANT",
				estimatedMinutes: 30,
			},
			expect.objectContaining({ onSuccess: expect.any(Function) }),
		);
	});
});
