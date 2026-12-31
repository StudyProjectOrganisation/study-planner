import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { QueryProvider } from "@/lib/query-provider";
import { createTopic, getCourses, getTopics, updateTopicStatus } from "./hook";
import {
	useCourses,
	useCreateTopic,
	useTopics,
	useUpdateTopicStatus,
} from "./hook-client";

vi.mock("./hook", () => ({
	getTopics: vi.fn(),
	getCourses: vi.fn(),
	createTopic: vi.fn(),
	updateTopicStatus: vi.fn(),
}));

const mockedGetTopics = vi.mocked(getTopics);
const mockedGetCourses = vi.mocked(getCourses);
const mockedCreateTopic = vi.mocked(createTopic);
const mockedUpdateTopicStatus = vi.mocked(updateTopicStatus);

function wrapper({ children }: { children: ReactNode }) {
	return <QueryProvider>{children}</QueryProvider>;
}

const validCourse = {
	id: "11111111-1111-4111-8111-111111111111",
	name: "Linear Algebra",
	color: "#2b9df4",
	userId: "22222222-2222-4222-8222-222222222222",
	createdAt: "2026-01-12T09:00:00.000Z",
	updatedAt: "2026-01-12T09:00:00.000Z",
};

const validTopic = {
	id: "33333333-3333-4333-8333-333333333333",
	subjectId: validCourse.id,
	title: "Eigenvalues",
	description: null,
	dueAt: null,
	priority: "MEDIUM" as const,
	status: "TODO" as const,
	estimatedMinutes: 45,
	completedAt: null,
	createdAt: "2026-01-12T09:00:00.000Z",
	updatedAt: "2026-01-12T09:00:00.000Z",
};

describe("useTopics", () => {
	beforeEach(() => {
		mockedGetTopics.mockReset();
		mockedGetCourses.mockReset();
		mockedCreateTopic.mockReset();
		mockedUpdateTopicStatus.mockReset();
	});

	it("exposes the topics from getTopics", async () => {
		mockedGetTopics.mockResolvedValue([validTopic]);

		const { result } = renderHook(() => useTopics(), { wrapper });

		await waitFor(() => expect(result.current.isSuccess).toBe(true));
		expect(result.current.data?.[0].title).toBe("Eigenvalues");
		expect(mockedGetTopics).toHaveBeenCalledTimes(1);
	});
});

describe("useCourses", () => {
	it("exposes the courses from getCourses", async () => {
		mockedGetCourses.mockResolvedValue([validCourse]);

		const { result } = renderHook(() => useCourses(), { wrapper });

		await waitFor(() => expect(result.current.isSuccess).toBe(true));
		expect(result.current.data?.[0].name).toBe("Linear Algebra");
		expect(mockedGetCourses).toHaveBeenCalledTimes(1);
	});
});

describe("useCreateTopic", () => {
	it("creates a topic through createTopic", async () => {
		mockedCreateTopic.mockResolvedValue(validTopic);

		const { result } = renderHook(() => useCreateTopic(), { wrapper });

		act(() => {
			result.current.mutate({
				subjectId: validCourse.id,
				title: "Eigenvalues",
				priority: "MEDIUM",
				estimatedMinutes: 45,
			});
		});

		await waitFor(() => expect(result.current.isSuccess).toBe(true));
		expect(mockedCreateTopic).toHaveBeenCalledTimes(1);
		expect(mockedCreateTopic).toHaveBeenCalledWith(
			{
				subjectId: validCourse.id,
				title: "Eigenvalues",
				priority: "MEDIUM",
				estimatedMinutes: 45,
			},
			expect.objectContaining({ client: expect.anything() }),
		);
	});
});

describe("useUpdateTopicStatus", () => {
	it("updates a topic status through updateTopicStatus", async () => {
		mockedUpdateTopicStatus.mockResolvedValue({
			...validTopic,
			status: "DONE",
		});

		const { result } = renderHook(() => useUpdateTopicStatus(), { wrapper });

		act(() => {
			result.current.mutate({ id: validTopic.id, status: "DONE" });
		});

		await waitFor(() => expect(result.current.isSuccess).toBe(true));
		expect(mockedUpdateTopicStatus).toHaveBeenCalledTimes(1);
		expect(mockedUpdateTopicStatus).toHaveBeenCalledWith(validTopic.id, "DONE");
	});
});
