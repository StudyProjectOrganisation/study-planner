import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "@/library/axios";
import {
	deleteChatSession,
	getChatSession,
	getChatSessions,
	getPlannerStatus,
	sendPlannerMessage,
	updateChatSession,
	uploadPlannerPdf,
} from "./hook";

vi.mock("@/library/axios", () => ({
	api: {
		get: vi.fn(),
		post: vi.fn(),
		patch: vi.fn(),
		delete: vi.fn(),
	},
}));

const get = vi.mocked(api.get);
const post = vi.mocked(api.post);
const patch = vi.mocked(api.patch);
const del = vi.mocked(api.delete);

const SESSION_ID = "11111111-1111-4111-8111-111111111111";
const USER_MESSAGE_ID = "22222222-2222-4222-8222-222222222222";
const ASSISTANT_MESSAGE_ID = "33333333-3333-4333-8333-333333333333";
const USER_ID = "99999999-9999-4999-8999-999999999999";

const validReply = {
	reply: "I found 2 topics.",
	mode: "exam-plan",
	chatSessionId: SESSION_ID,
	userMessageId: USER_MESSAGE_ID,
	assistantMessageId: ASSISTANT_MESSAGE_ID,
	plan: {
		title: "Linear Algebra",
		totalMinutes: 105,
		blocks: [
			{
				id: "focus-1",
				kind: "focus",
				minutes: 105,
				topics: [{ title: "Eigenvalues", minutes: 45 }],
			},
		],
	},
	subjectId: null,
	topicsCreated: 0,
	uploadId: null,
};

const validSession = {
	id: SESSION_ID,
	userId: USER_ID,
	title: "Eigenvalues plan",
	mode: "exam-plan",
	messageCount: 2,
	createdAt: "2026-01-12T09:00:00.000Z",
	updatedAt: "2026-01-12T09:10:00.000Z",
};

const validSessionDetail = {
	...validSession,
	messages: [
		{
			id: USER_MESSAGE_ID,
			sessionId: SESSION_ID,
			role: "user",
			content: "Plan eigenvalues",
			mode: "exam-plan",
			plan: null,
			subjectId: null,
			uploadId: null,
			attachmentName: null,
			createdAt: "2026-01-12T09:05:00.000Z",
		},
		{
			id: ASSISTANT_MESSAGE_ID,
			sessionId: SESSION_ID,
			role: "assistant",
			content: "Here is your plan.",
			mode: "exam-plan",
			plan: validReply.plan,
			subjectId: null,
			uploadId: null,
			attachmentName: null,
			createdAt: "2026-01-12T09:06:00.000Z",
		},
	],
};

describe("sendPlannerMessage", () => {
	beforeEach(() => {
		get.mockReset();
		post.mockReset();
		patch.mockReset();
		del.mockReset();
	});

	it("posts to the planner endpoint with credentials and parses the reply", async () => {
		post.mockResolvedValue({ data: validReply });

		const result = await sendPlannerMessage({
			message: "Linear Algebra: eigenvalues",
			mode: "exam-plan",
		});

		expect(post).toHaveBeenCalledWith(
			"/planner/messages",
			{ message: "Linear Algebra: eigenvalues", mode: "exam-plan" },
			expect.objectContaining({ withCredentials: true }),
		);
		expect(result.plan?.title).toBe("Linear Algebra");
		expect(result.chatSessionId).toBe(SESSION_ID);
	});

	it("throws a friendly error when the response does not match the schema", async () => {
		post.mockResolvedValue({ data: { reply: 6 } });

		await expect(
			sendPlannerMessage({ message: "Hi", mode: "qa" }),
		).rejects.toThrow(
			"Could not get a reply from the planner. Please try again.",
		);
	});
});

describe("chat session hooks", () => {
	beforeEach(() => {
		get.mockReset();
		post.mockReset();
		patch.mockReset();
		del.mockReset();
	});

	it("lists chat sessions with credentials and parses them", async () => {
		get.mockResolvedValue({ data: [validSession] });

		const result = await getChatSessions();

		expect(get).toHaveBeenCalledWith("/chat-sessions", {
			withCredentials: true,
		});
		expect(result).toEqual([validSession]);
	});

	it("fetches one chat session with its messages", async () => {
		get.mockResolvedValue({ data: validSessionDetail });

		const result = await getChatSession(SESSION_ID);

		expect(get).toHaveBeenCalledWith(`/chat-sessions/${SESSION_ID}`, {
			withCredentials: true,
		});
		expect(result.messages).toHaveLength(2);
		expect(result.messages[1]?.plan?.title).toBe("Linear Algebra");
	});

	it("renames a chat session", async () => {
		patch.mockResolvedValue({
			data: { ...validSession, title: "Renamed chat" },
		});

		const result = await updateChatSession(SESSION_ID, {
			title: "Renamed chat",
		});

		expect(patch).toHaveBeenCalledWith(
			`/chat-sessions/${SESSION_ID}`,
			{ title: "Renamed chat" },
			{ withCredentials: true },
		);
		expect(result.title).toBe("Renamed chat");
	});

	it("deletes a chat session", async () => {
		del.mockResolvedValue({ data: undefined });

		await expect(deleteChatSession(SESSION_ID)).resolves.toBeUndefined();
		expect(del).toHaveBeenCalledWith(`/chat-sessions/${SESSION_ID}`, {
			withCredentials: true,
		});
	});
});

describe("getPlannerStatus", () => {
	beforeEach(() => {
		get.mockReset();
		post.mockReset();
	});

	it("fetches the status endpoint and parses it", async () => {
		get.mockResolvedValue({ data: { ok: true, model: "llama3.2" } });

		const result = await getPlannerStatus();

		expect(get).toHaveBeenCalledWith("/planner/status", {
			withCredentials: true,
		});
		expect(result).toEqual({ ok: true, model: "llama3.2" });
	});
});

describe("uploadPlannerPdf", () => {
	beforeEach(() => {
		get.mockReset();
		post.mockReset();
	});

	it("posts the file as multipart and parses the upload", async () => {
		post.mockResolvedValue({
			data: {
				id: SESSION_ID,
				userId: USER_MESSAGE_ID,
				originalName: "cells.pdf",
				fileName: "cells.pdf",
				mimeType: "application/pdf",
				size: 1024,
				createdAt: "2026-01-12T09:00:00.000Z",
				updatedAt: "2026-01-12T09:00:00.000Z",
			},
		});

		const file = new File(["%PDF"], "cells.pdf", {
			type: "application/pdf",
		});
		const result = await uploadPlannerPdf(file);

		expect(result.originalName).toBe("cells.pdf");
	});
});
