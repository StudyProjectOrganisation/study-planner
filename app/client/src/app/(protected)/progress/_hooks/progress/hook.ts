import {
	type ProgressResponse,
	progressResponseSchema,
} from "@study-planner/shared/schema/progress";
import { api } from "@/library/axios";

export async function getProgress(): Promise<ProgressResponse> {
	const { data } = await api.get("/progress", {
		withCredentials: true,
	});

	const parsed = progressResponseSchema.safeParse(data);
	if (!parsed.success) {
		throw new Error("Could not load your progress. Please try again.");
	}

	return parsed.data;
}
