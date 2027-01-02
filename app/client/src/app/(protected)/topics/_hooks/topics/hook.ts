import {
	type SubjectResponse,
	subjectResponseSchema,
} from "@study-planner/shared/schema/subject";
import type { TaskStatus } from "@study-planner/shared/schema/task";
import {
	type CreateTask,
	type TaskResponse,
	taskResponseSchema,
} from "@study-planner/shared/schema/task";
import { z } from "zod";
import { api } from "@/library/axios";

const subjectsResponseSchema = z.array(subjectResponseSchema);
const tasksResponseSchema = z.array(taskResponseSchema);

export async function getTopics(): Promise<TaskResponse[]> {
	const { data } = await api.get("/tasks", {
		withCredentials: true,
	});

	const parsed = tasksResponseSchema.safeParse(data);
	if (!parsed.success) {
		throw new Error("Could not load your topics. Please try again.");
	}

	return parsed.data;
}

export async function getTopic(id: string): Promise<TaskResponse> {
	const { data } = await api.get(`/tasks/${id}`, {
		withCredentials: true,
	});

	const parsed = taskResponseSchema.safeParse(data);
	if (!parsed.success) {
		throw new Error("Could not load this topic. Please try again.");
	}

	return parsed.data;
}

export async function getCourse(id: string): Promise<SubjectResponse> {
	const { data } = await api.get(`/subjects/${id}`, {
		withCredentials: true,
	});

	const parsed = subjectResponseSchema.safeParse(data);
	if (!parsed.success) {
		throw new Error("Could not load this course. Please try again.");
	}

	return parsed.data;
}

export async function getCourses(): Promise<SubjectResponse[]> {
	const { data } = await api.get("/subjects", {
		withCredentials: true,
	});

	const parsed = subjectsResponseSchema.safeParse(data);
	if (!parsed.success) {
		throw new Error("Could not load your courses. Please try again.");
	}

	return parsed.data;
}

export async function createTopic(input: CreateTask): Promise<TaskResponse> {
	const { data } = await api.post("/tasks", input, {
		withCredentials: true,
	});

	const parsed = taskResponseSchema.safeParse(data);
	if (!parsed.success) {
		throw new Error("Could not add this topic. Please try again.");
	}

	return parsed.data;
}

export async function updateTopicStatus(
	id: string,
	status: TaskStatus,
): Promise<TaskResponse> {
	const { data } = await api.patch(
		`/tasks/${id}`,
		{
			status,
			// The server stores completedAt as provided, so stamp it here:
			// set when the topic is done, cleared when it moves back.
			completedAt: status === "DONE" ? new Date().toISOString() : null,
		},
		{
			withCredentials: true,
		},
	);

	const parsed = taskResponseSchema.safeParse(data);
	if (!parsed.success) {
		throw new Error("Could not update this topic. Please try again.");
	}

	return parsed.data;
}
