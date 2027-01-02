import {
	type ChatSessionDetailResponse,
	type ChatSessionResponse,
	chatSessionDetailResponseSchema,
	chatSessionResponseSchema,
	type UpdateChatSession,
} from "@study-planner/shared/schema/chat-session";
import {
	type PlannerResponse,
	type PlannerStatus,
	plannerResponseSchema,
	plannerStatusSchema,
	type SendPlannerMessage,
} from "@study-planner/shared/schema/planner";
import {
	type UploadResponse,
	uploadResponseSchema,
} from "@study-planner/shared/schema/upload";
import { z } from "zod";
import { api } from "@/library/axios";

export async function sendPlannerMessage(
	input: SendPlannerMessage,
): Promise<PlannerResponse> {
	const { data } = await api.post("/planner/messages", input, {
		withCredentials: true,
		timeout: 180_000,
	});

	const parsed = plannerResponseSchema.safeParse(data);
	if (!parsed.success) {
		throw new Error(
			"Could not get a reply from the planner. Please try again.",
		);
	}

	return parsed.data;
}

export async function getPlannerStatus(): Promise<PlannerStatus> {
	const { data } = await api.get("/planner/status", {
		withCredentials: true,
	});

	const parsed = plannerStatusSchema.safeParse(data);
	if (!parsed.success) {
		throw new Error("Could not check the planner assistant.");
	}

	return parsed.data;
}

const chatSessionsResponseSchema = z.array(chatSessionResponseSchema);

export async function getChatSessions(): Promise<ChatSessionResponse[]> {
	const { data } = await api.get("/chat-sessions", {
		withCredentials: true,
	});

	const parsed = chatSessionsResponseSchema.safeParse(data);
	if (!parsed.success) {
		throw new Error("Could not load your past chats. Please try again.");
	}

	return parsed.data;
}

export async function getChatSession(
	id: string,
): Promise<ChatSessionDetailResponse> {
	const { data } = await api.get(`/chat-sessions/${id}`, {
		withCredentials: true,
	});

	const parsed = chatSessionDetailResponseSchema.safeParse(data);
	if (!parsed.success) {
		throw new Error("Could not open that chat. Please try again.");
	}

	return parsed.data;
}

export async function updateChatSession(
	id: string,
	input: UpdateChatSession,
): Promise<ChatSessionResponse> {
	const { data } = await api.patch(`/chat-sessions/${id}`, input, {
		withCredentials: true,
	});

	const parsed = chatSessionResponseSchema.safeParse(data);
	if (!parsed.success) {
		throw new Error("Could not rename that chat. Please try again.");
	}

	return parsed.data;
}

export async function deleteChatSession(id: string): Promise<void> {
	await api.delete(`/chat-sessions/${id}`, {
		withCredentials: true,
	});
}

export async function uploadPlannerPdf(file: File): Promise<UploadResponse> {
	const formData = new FormData();
	formData.append("file", file);

	const { data } = await api.post("/uploads", formData, {
		withCredentials: true,
		headers: { "Content-Type": "multipart/form-data" },
	});

	const parsed = uploadResponseSchema.safeParse(data);
	if (!parsed.success) {
		throw new Error("Could not upload that PDF. Please try again.");
	}

	return parsed.data;
}
