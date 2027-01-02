import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "@/library/axios";
import { createCourse, getCourse, getCourses, getTasks } from "./hook";

vi.mock("@/library/axios", () => ({
	api: {
		get: vi.fn(),
		post: vi.fn(),
	},
}));

const get = vi.mocked(api.get);
const post = vi.mocked(api.post);

const validCourse = {
	id: "11111111-1111-4111-8111-111111111111",
	name: "Linear Algebra",
	color: "#2b9df4",
	userId: "22222222-2222-4222-8222-222222222222",
	createdAt: "2026-01-12T09:00:00.000Z",
	updatedAt: "2026-01-12T09:00:00.000Z",
};

describe("getCourses", () => {
	beforeEach(() => {
		get.mockReset();
		post.mockReset();
	});

	it("fetches the subjects endpoint with credentials and parses the list", async () => {
		get.mockResolvedValue({ data: [validCourse] });

		const result = await getCourses();

		expect(get).toHaveBeenCalledWith("/subjects", {
			withCredentials: true,
		});
		expect(result).toHaveLength(1);
		expect(result[0].name).toBe("Linear Algebra");
	});

	it("throws a friendly error when the response does not match the schema", async () => {
		get.mockResolvedValue({ data: [{ name: 6 }] });

		await expect(getCourses()).rejects.toThrow(
			"Could not load your courses. Please try again.",
		);
	});
});

describe("getCourse", () => {
	it("fetches a single subject by id with credentials and parses it", async () => {
		get.mockResolvedValue({ data: validCourse });

		const result = await getCourse(validCourse.id);

		expect(get).toHaveBeenCalledWith(`/subjects/${validCourse.id}`, {
			withCredentials: true,
		});
		expect(result.name).toBe("Linear Algebra");
	});

	it("throws a friendly error when the response does not match the schema", async () => {
		get.mockResolvedValue({ data: { name: 6 } });

		await expect(getCourse(validCourse.id)).rejects.toThrow(
			"Could not load this course. Please try again.",
		);
	});
});

describe("getTasks", () => {
	it("fetches the tasks endpoint with credentials and parses the list", async () => {
		get.mockResolvedValue({
			data: [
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
			],
		});

		const result = await getTasks();

		expect(get).toHaveBeenCalledWith("/tasks", { withCredentials: true });
		expect(result).toHaveLength(1);
		expect(result[0].estimatedMinutes).toBe(45);
	});

	it("throws a friendly error when the response does not match the schema", async () => {
		get.mockResolvedValue({ data: [{ title: 6 }] });

		await expect(getTasks()).rejects.toThrow(
			"Could not load your topics. Please try again.",
		);
	});
});

describe("createCourse", () => {
	it("posts the input to the subjects endpoint and parses the created course", async () => {
		post.mockResolvedValue({ data: validCourse });

		const result = await createCourse({
			name: "Linear Algebra",
			color: "#2b9df4",
		});

		expect(post).toHaveBeenCalledWith(
			"/subjects",
			{ name: "Linear Algebra", color: "#2b9df4" },
			{ withCredentials: true },
		);
		expect(result.id).toBe(validCourse.id);
	});

	it("throws a friendly error when the created course does not match the schema", async () => {
		post.mockResolvedValue({ data: { name: "Linear Algebra" } });

		await expect(
			createCourse({ name: "Linear Algebra", color: "#2b9df4" }),
		).rejects.toThrow("Could not add this course. Please try again.");
	});
});
