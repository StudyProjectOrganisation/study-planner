import {
	type CreateSubject,
	type SubjectResponse,
	subjectResponseSchema,
} from "@study-planner/shared/schema/subject";
import {
	type TaskResponse,
	taskResponseSchema,
} from "@study-planner/shared/schema/task";
import { z } from "zod";
import { api } from "@/library/axios";

const subjectsResponseSchema = z.array(subjectResponseSchema);
const tasksResponseSchema = z.array(taskResponseSchema);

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

export async function getTasks(): Promise<TaskResponse[]> {
	const { data } = await api.get("/tasks", {
		withCredentials: true,
	});

	const parsed = tasksResponseSchema.safeParse(data);
	if (!parsed.success) {
		throw new Error("Could not load your topics. Please try again.");
	}

	return parsed.data;
}

export async function createCourse(
	input: CreateSubject,
): Promise<SubjectResponse> {
	const { data } = await api.post("/subjects", input, {
		withCredentials: true,
	});

	const parsed = subjectResponseSchema.safeParse(data);
	if (!parsed.success) {
		throw new Error("Could not add this course. Please try again.");
	}

	return parsed.data;
}
