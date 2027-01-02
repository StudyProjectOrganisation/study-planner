import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { QueryProvider } from "@/lib/query-provider";
import { createCourse, getCourse, getCourses, getTasks } from "./hook";
import {
	useCourse,
	useCourses,
	useCreateCourse,
	useTasks,
} from "./hook-client";

vi.mock("./hook", () => ({
	getCourses: vi.fn(),
	getCourse: vi.fn(),
	getTasks: vi.fn(),
	createCourse: vi.fn(),
}));

const mockedGetCourses = vi.mocked(getCourses);
const mockedGetCourse = vi.mocked(getCourse);
const mockedGetTasks = vi.mocked(getTasks);
const mockedCreateCourse = vi.mocked(createCourse);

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

describe("useCourses", () => {
	beforeEach(() => {
		mockedGetCourses.mockReset();
		mockedGetCourse.mockReset();
		mockedGetTasks.mockReset();
		mockedCreateCourse.mockReset();
	});

	it("exposes the courses from getCourses", async () => {
		mockedGetCourses.mockResolvedValue([validCourse]);

		const { result } = renderHook(() => useCourses(), { wrapper });

		await waitFor(() => expect(result.current.isSuccess).toBe(true));
		expect(result.current.data?.[0].name).toBe("Linear Algebra");
		expect(mockedGetCourses).toHaveBeenCalledTimes(1);
	});
});

describe("useCourse", () => {
	it("exposes the course from getCourse", async () => {
		mockedGetCourse.mockResolvedValue(validCourse);

		const { result } = renderHook(() => useCourse(validCourse.id), { wrapper });

		await waitFor(() => expect(result.current.isSuccess).toBe(true));
		expect(result.current.data?.name).toBe("Linear Algebra");
		expect(mockedGetCourse).toHaveBeenCalledTimes(1);
		expect(mockedGetCourse).toHaveBeenCalledWith(validCourse.id);
	});
});

describe("useTasks", () => {
	it("exposes the tasks from getTasks", async () => {
		mockedGetTasks.mockResolvedValue([
			{
				id: "33333333-3333-4333-8333-333333333333",
				subjectId: validCourse.id,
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
		]);

		const { result } = renderHook(() => useTasks(), { wrapper });

		await waitFor(() => expect(result.current.isSuccess).toBe(true));
		expect(result.current.data?.[0].title).toBe("Eigenvalues");
		expect(mockedGetTasks).toHaveBeenCalledTimes(1);
	});
});

describe("useCreateCourse", () => {
	it("creates a course through createCourse", async () => {
		mockedCreateCourse.mockResolvedValue(validCourse);

		const { result } = renderHook(() => useCreateCourse(), { wrapper });

		act(() => {
			result.current.mutate({ name: "Linear Algebra", color: "#2b9df4" });
		});

		await waitFor(() => expect(result.current.isSuccess).toBe(true));
		expect(mockedCreateCourse).toHaveBeenCalledTimes(1);
		expect(mockedCreateCourse).toHaveBeenCalledWith(
			{ name: "Linear Algebra", color: "#2b9df4" },
			expect.objectContaining({ client: expect.anything() }),
		);
	});
});
