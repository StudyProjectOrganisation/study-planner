import type { SubjectResponse } from "@study-planner/shared/schema/subject";
import type { TaskResponse } from "@study-planner/shared/schema/task";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { TopicDetailSection } from "./TopicDetailSection";

const mocks = vi.hoisted(() => ({
	topic: null as TaskResponse | null,
	course: null as SubjectResponse | null,
	coursePending: false,
	isError: false,
	refetch: vi.fn(),
	updateMutate: vi.fn(),
	isUpdatePending: false,
	isUpdateError: false,
}));

vi.mock("../_hooks/topics/hook-client", () => ({
	useTopic: () => ({
		data: mocks.topic,
		isPending: mocks.topic === null && !mocks.isError,
		isError: mocks.isError,
		refetch: mocks.refetch,
	}),
	useCourse: () => ({
		data: mocks.course,
		isPending: mocks.coursePending,
		isError: false,
	}),
	useUpdateTopicStatus: () => ({
		mutate: mocks.updateMutate,
		isPending: mocks.isUpdatePending,
		isError: mocks.isUpdateError,
	}),
}));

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

describe("TopicDetailSection", () => {
	beforeEach(() => {
		mocks.topic = topic;
		mocks.course = course;
		mocks.coursePending = false;
		mocks.isError = false;
		mocks.isUpdatePending = false;
		mocks.isUpdateError = false;
		mocks.refetch.mockReset();
		mocks.updateMutate.mockReset();
	});

	it("renders the topic detail with description, dates, status control and its course", () => {
		render(<TopicDetailSection id={topic.id} />);

		expect(screen.getByRole("heading", { name: "Eigenvalues" })).toBeTruthy();
		expect(
			screen.getByText("Vectors that keep their direction when transformed."),
		).toBeTruthy();
		expect(
			screen.getByText(/Important priority · 1h planned · Due 10 Feb 2026/),
		).toBeTruthy();
		expect(screen.getByText("Estimated time")).toBeTruthy();
		expect(screen.getByText("1h")).toBeTruthy();
		expect(screen.getByText("Due")).toBeTruthy();
		expect(screen.getByText("10 Feb 2026")).toBeTruthy();
		expect(screen.getByText("Completed")).toBeTruthy();
		expect(screen.getByText("Not yet")).toBeTruthy();
		expect(screen.getByText("Added · last updated")).toBeTruthy();
		expect(screen.getByText("12 Jan 2026 · 20 Jan 2026")).toBeTruthy();
		expect(
			(screen.getByLabelText("Status for Eigenvalues") as HTMLSelectElement)
				.value,
		).toBe("IN_PROGRESS");

		expect(screen.getByText("Linear Algebra")).toBeTruthy();
		expect(
			screen.getByRole("link", { name: "View course" }).getAttribute("href"),
		).toBe(`/courses/${course.id}`);
		expect(
			screen.getByRole("link", { name: "All topics" }).getAttribute("href"),
		).toBe("/topics");
	});

	it("updates the status through the mutation", () => {
		render(<TopicDetailSection id={topic.id} />);

		fireEvent.change(screen.getByLabelText("Status for Eigenvalues"), {
			target: { value: "DONE" },
		});

		expect(mocks.updateMutate).toHaveBeenCalledTimes(1);
		expect(mocks.updateMutate).toHaveBeenCalledWith({
			id: topic.id,
			status: "DONE",
		});
	});

	it("shows an empty description note and defaults when fields are missing", () => {
		mocks.topic = {
			...topic,
			description: null,
			dueAt: null,
			estimatedMinutes: null,
			status: "DONE",
			completedAt: "2026-01-20T09:00:00.000Z",
		};
		render(<TopicDetailSection id={topic.id} />);

		expect(screen.getByText(/No description for this topic yet/)).toBeTruthy();
		expect(screen.getByText("No time planned")).toBeTruthy();
		expect(screen.getByText("No due date")).toBeTruthy();
		expect(screen.getByText("20 Jan 2026")).toBeTruthy();
	});

	it("shows a loading status while the topic is pending", () => {
		mocks.topic = null;
		render(<TopicDetailSection id={topic.id} />);

		expect(screen.getByRole("status").textContent).toContain(
			"Loading this topic",
		);
		expect(screen.queryByRole("heading", { name: "Belongs to" })).toBeNull();
	});

	it("shows an error alert and retries on click", () => {
		mocks.isError = true;
		mocks.topic = null;
		render(<TopicDetailSection id={topic.id} />);

		expect(screen.getByRole("alert").textContent).toContain(
			"Couldn’t load this topic",
		);
		fireEvent.click(screen.getByRole("button", { name: "Try again" }));
		expect(mocks.refetch).toHaveBeenCalledTimes(1);
	});
});
