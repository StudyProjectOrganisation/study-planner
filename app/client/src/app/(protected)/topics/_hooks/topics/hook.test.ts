import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "@/library/axios";
import {
	createTopic,
	getCourse,
	getCourses,
	getTopic,
	getTopics,
	updateTopicStatus,
} from "./hook";

vi.mock("@/library/axios", () => ({
	api: {
		get: vi.fn(),
		post: vi.fn(),
		patch: vi.fn(),
	},
}));

const get = vi.mocked(api.get);
const post = vi.mocked(api.post);
const patch = vi.mocked(api.patch);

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
	priority: "MEDIUM",
	status: "TODO",
	estimatedMinutes: 45,
	completedAt: null,
	createdAt: "2026-01-12T09:00:00.000Z",
	updatedAt: "2026-01-12T09:00:00.000Z",
};

describe("getTopics", () => {
	beforeEach(() => {
		get.mockReset();
		post.mockReset();
		patch.mockReset();
	});

	it("fetches the tasks endpoint with credentials and parses the list", async () => {
		get.mockResolvedValue({ data: [validTopic] });

		const result = await getTopics();

		expect(get).toHaveBeenCalledWith("/tasks", { withCredentials: true });
		expect(result).toHaveLength(1);
		expect(result[0].title).toBe("Eigenvalues");
	});

	it("throws a friendly error when the response does not match the schema", async () => {
		get.mockResolvedValue({ data: [{ title: 6 }] });

		await expect(getTopics()).rejects.toThrow(
			"Could not load your topics. Please try again.",
		);
	});
});

describe("getTopic", () => {
	it("fetches a single task by id with credentials and parses it", async () => {
		get.mockResolvedValue({ data: validTopic });

		const result = await getTopic(validTopic.id);

		expect(get).toHaveBeenCalledWith(`/tasks/${validTopic.id}`, {
			withCredentials: true,
		});
		expect(result.title).toBe("Eigenvalues");
	});

	it("throws a friendly error when the response does not match the schema", async () => {
		get.mockResolvedValue({ data: { title: 6 } });

		await expect(getTopic(validTopic.id)).rejects.toThrow(
			"Could not load this topic. Please try again.",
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

describe("getCourses", () => {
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

describe("createTopic", () => {
	it("posts the input to the tasks endpoint and parses the created topic", async () => {
		post.mockResolvedValue({ data: validTopic });

		const result = await createTopic({
			subjectId: validCourse.id,
			title: "Eigenvalues",
			priority: "MEDIUM",
			estimatedMinutes: 45,
		});

		expect(post).toHaveBeenCalledWith(
			"/tasks",
			{
				subjectId: validCourse.id,
				title: "Eigenvalues",
				priority: "MEDIUM",
				estimatedMinutes: 45,
			},
			{ withCredentials: true },
		);
		expect(result.id).toBe(validTopic.id);
	});

	it("throws a friendly error when the created topic does not match the schema", async () => {
		post.mockResolvedValue({ data: { title: "Eigenvalues" } });

		await expect(
			createTopic({ subjectId: validCourse.id, title: "Eigenvalues" }),
		).rejects.toThrow("Could not add this topic. Please try again.");
	});
});

describe("updateTopicStatus", () => {
	it("patches the status with a completedAt stamp when done", async () => {
		patch.mockResolvedValue({
			data: { ...validTopic, status: "DONE" },
		});

		const result = await updateTopicStatus(validTopic.id, "DONE");

		expect(patch).toHaveBeenCalledWith(
			`/tasks/${validTopic.id}`,
			{
				status: "DONE",
				completedAt: expect.any(String),
			},
			{ withCredentials: true },
		);
		expect(result.status).toBe("DONE");
	});

	it("clears completedAt when the topic moves back from done", async () => {
		patch.mockResolvedValue({ data: validTopic });

		await updateTopicStatus(validTopic.id, "TODO");

		expect(patch).toHaveBeenCalledWith(
			`/tasks/${validTopic.id}`,
			{ status: "TODO", completedAt: null },
			{ withCredentials: true },
		);
	});

	it("throws a friendly error when the updated topic does not match the schema", async () => {
		patch.mockResolvedValue({ data: { title: "Eigenvalues" } });

		await expect(updateTopicStatus(validTopic.id, "DONE")).rejects.toThrow(
			"Could not update this topic. Please try again.",
		);
	});
});
