import { BadGatewayException, NotFoundException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PlannerService } from "@/module/planner/planner.service.js";

const USER_ID = "user-1";
const CHAT_SESSION_ID = "11111111-1111-4111-8111-111111111111";
const USER_MESSAGE_ID = "22222222-2222-4222-8222-222222222222";
const ASSISTANT_MESSAGE_ID = "33333333-3333-4333-8333-333333333333";

function makePrisma() {
	return {
		upload: { findFirst: vi.fn() },
		subject: {
			findFirst: vi.fn(),
			create: vi.fn(),
		},
		task: { create: vi.fn() },
		chatSession: {
			findFirst: vi.fn().mockResolvedValue(null),
			create: vi.fn().mockResolvedValue({ id: CHAT_SESSION_ID }),
			update: vi.fn().mockResolvedValue({ id: CHAT_SESSION_ID }),
		},
		chatMessage: {
			findFirst: vi.fn().mockResolvedValue(null),
			findMany: vi.fn().mockResolvedValue([]),
			create: vi
				.fn()
				.mockResolvedValueOnce({ id: USER_MESSAGE_ID })
				.mockResolvedValueOnce({ id: ASSISTANT_MESSAGE_ID }),
			update: vi.fn().mockResolvedValue({ id: ASSISTANT_MESSAGE_ID }),
		},
	};
}

function makeService(prisma: ReturnType<typeof makePrisma>) {
	const config = {
		get: vi.fn((key: string) =>
			key === "app.aiServiceUrl" ? "http://127.0.0.1:8001" : "llama3.2",
		),
	} as unknown as ConfigService;
	return new PlannerService(prisma as never, config);
}

function mockAiResponse(body: object) {
	return vi.fn(async () => ({
		ok: true,
		json: async () => body,
	}));
}

const aiPlan = {
	reply: "I found 2 topics.",
	mode: "exam-plan",
	title: "Linear Algebra",
	topics: [
		{ title: "Eigenvalues", minutes: 45 },
		{ title: "PCA", minutes: 60 },
	],
	blocks: [
		{
			id: "focus-1",
			kind: "focus",
			minutes: 105,
			topics: [
				{ title: "Eigenvalues", minutes: 45 },
				{ title: "PCA", minutes: 60 },
			],
		},
		{ id: "break-1", kind: "break", minutes: 15, topics: [] },
	],
	total_minutes: 105,
};

afterEach(() => {
	vi.unstubAllGlobals();
});

describe("PlannerService.sendMessage", () => {
	it("answers a qa question via the AI service without a plan", async () => {
		const prisma = makePrisma();
		const service = makeService(prisma);
		vi.stubGlobal(
			"fetch",
			mockAiResponse({
				reply: "Start with the basics.",
				mode: "qa",
				title: null,
				topics: [],
				blocks: [],
				total_minutes: 0,
			}),
		);

		const result = await service.sendMessage(USER_ID, {
			message: "How do I revise?",
			mode: "qa",
		});

		expect(result.reply).toContain("Start with the basics");
		expect(result.plan).toBeNull();
		expect(result.topicsCreated).toBe(0);
		expect(result.chatSessionId).toBe(CHAT_SESSION_ID);
		expect(result.userMessageId).toBe(USER_MESSAGE_ID);
		expect(result.assistantMessageId).toBe(ASSISTANT_MESSAGE_ID);
	});

	it("returns a plan and persists it when applyPlan is true", async () => {
		const prisma = makePrisma();
		prisma.subject.create.mockResolvedValue({ id: "subject-1" });
		prisma.task.create.mockResolvedValue({});
		const service = makeService(prisma);
		vi.stubGlobal("fetch", mockAiResponse(aiPlan));

		const result = await service.sendMessage(USER_ID, {
			message: "Linear Algebra: eigenvalues, PCA",
			mode: "exam-plan",
			applyPlan: true,
		});

		expect(result.plan?.title).toBe("Linear Algebra");
		expect(result.subjectId).toBe("subject-1");
		expect(result.topicsCreated).toBe(2);
		expect(prisma.task.create).toHaveBeenCalledTimes(2);
	});

	it("does not persist when applyPlan is omitted", async () => {
		const prisma = makePrisma();
		const service = makeService(prisma);
		vi.stubGlobal("fetch", mockAiResponse(aiPlan));

		const result = await service.sendMessage(USER_ID, {
			message: "Linear Algebra: eigenvalues, PCA",
			mode: "exam-plan",
		});

		expect(result.plan).not.toBeNull();
		expect(prisma.subject.create).not.toHaveBeenCalled();
		expect(prisma.task.create).not.toHaveBeenCalled();
	});

	it("throws NotFound when the upload belongs to someone else", async () => {
		const prisma = makePrisma();
		prisma.upload.findFirst.mockResolvedValue(null);
		const service = makeService(prisma);
		vi.stubGlobal("fetch", mockAiResponse(aiPlan));

		await expect(
			service.sendMessage(USER_ID, {
				message: "Plan from this PDF",
				mode: "pdf-plan",
				uploadId: "11111111-1111-4111-8111-111111111111",
			}),
		).rejects.toBeInstanceOf(NotFoundException);
	});

	it("creates a titled session and persists both turns when no session id is given", async () => {
		const prisma = makePrisma();
		const service = makeService(prisma);
		vi.stubGlobal(
			"fetch",
			mockAiResponse({
				reply: "Start with the basics.",
				mode: "qa",
				title: null,
				topics: [],
				blocks: [],
				total_minutes: 0,
			}),
		);

		await service.sendMessage(USER_ID, {
			message: "  How do I revise eigenvalues?  ",
			mode: "qa",
		});

		expect(prisma.chatSession.create).toHaveBeenCalledWith(
			expect.objectContaining({
				data: {
					userId: USER_ID,
					title: "How do I revise eigenvalues?",
					mode: "qa",
				},
			}),
		);
		expect(prisma.chatMessage.create).toHaveBeenCalledTimes(2);
		expect(prisma.chatMessage.create).toHaveBeenNthCalledWith(
			1,
			expect.objectContaining({
				data: expect.objectContaining({
					sessionId: CHAT_SESSION_ID,
					role: "USER",
					content: "  How do I revise eigenvalues?  ",
				}),
			}),
		);
		expect(prisma.chatMessage.create).toHaveBeenNthCalledWith(
			2,
			expect.objectContaining({
				data: expect.objectContaining({
					sessionId: CHAT_SESSION_ID,
					role: "ASSISTANT",
					content: "Start with the basics.",
					planJson: null,
				}),
			}),
		);
	});

	it("appends to an existing session and loads its stored history", async () => {
		const prisma = makePrisma();
		prisma.chatSession.findFirst.mockResolvedValue({ id: CHAT_SESSION_ID });
		// Stored history is queried newest-first, then reversed.
		prisma.chatMessage.findMany.mockResolvedValue([
			{ role: "ASSISTANT", content: "Earlier answer" },
			{ role: "USER", content: "Earlier question" },
		]);
		const service = makeService(prisma);
		let sentBody: { history?: unknown } = {};
		vi.stubGlobal(
			"fetch",
			vi.fn(async (_url: string, init?: { body?: string }) => {
				sentBody = JSON.parse(init?.body ?? "{}") as { history?: unknown };
				return {
					ok: true,
					json: async () => ({
						reply: "Follow-up answer.",
						mode: "qa",
						title: null,
						topics: [],
						blocks: [],
						total_minutes: 0,
					}),
				};
			}),
		);

		const result = await service.sendMessage(USER_ID, {
			message: "And after that?",
			mode: "qa",
			chatSessionId: CHAT_SESSION_ID,
		});

		expect(result.chatSessionId).toBe(CHAT_SESSION_ID);
		expect(prisma.chatSession.create).not.toHaveBeenCalled();
		expect(prisma.chatSession.update).toHaveBeenCalledWith(
			expect.objectContaining({
				where: { id: CHAT_SESSION_ID },
				data: { mode: "qa" },
			}),
		);
		expect(sentBody.history).toEqual([
			{ role: "user", content: "Earlier question" },
			{ role: "assistant", content: "Earlier answer" },
		]);
	});

	it("throws NotFound when the chat session belongs to someone else", async () => {
		const prisma = makePrisma();
		prisma.chatSession.findFirst.mockResolvedValue(null);
		const service = makeService(prisma);
		vi.stubGlobal("fetch", mockAiResponse(aiPlan));

		await expect(
			service.sendMessage(USER_ID, {
				message: "Hi",
				mode: "qa",
				chatSessionId: CHAT_SESSION_ID,
			}),
		).rejects.toBeInstanceOf(NotFoundException);
		expect(prisma.chatMessage.create).not.toHaveBeenCalled();
	});

	it("updates the existing assistant message when saving a plan", async () => {
		const prisma = makePrisma();
		prisma.chatSession.findFirst.mockResolvedValue({ id: CHAT_SESSION_ID });
		prisma.chatMessage.findFirst.mockResolvedValue({
			id: ASSISTANT_MESSAGE_ID,
		});
		prisma.subject.create.mockResolvedValue({ id: "subject-1" });
		prisma.task.create.mockResolvedValue({});
		const service = makeService(prisma);
		vi.stubGlobal("fetch", mockAiResponse(aiPlan));

		const result = await service.sendMessage(USER_ID, {
			message: "Save this plan to my courses.",
			mode: "exam-plan",
			applyPlan: true,
			chatSessionId: CHAT_SESSION_ID,
			existingAssistantMessageId: ASSISTANT_MESSAGE_ID,
		});

		expect(result.userMessageId).toBeNull();
		expect(result.assistantMessageId).toBe(ASSISTANT_MESSAGE_ID);
		expect(result.subjectId).toBe("subject-1");
		expect(prisma.chatMessage.create).not.toHaveBeenCalled();
		expect(prisma.chatMessage.update).toHaveBeenCalledWith(
			expect.objectContaining({
				where: { id: ASSISTANT_MESSAGE_ID },
				data: expect.objectContaining({
					subjectId: "subject-1",
					mode: "exam-plan",
				}),
			}),
		);
	});

	it("throws BadGateway when the AI service is unreachable", async () => {
		const prisma = makePrisma();
		const service = makeService(prisma);
		vi.stubGlobal(
			"fetch",
			vi.fn(async () => {
				throw new Error("ECONNREFUSED");
			}),
		);

		await expect(
			service.sendMessage(USER_ID, {
				message: "Plan my exam",
				mode: "exam-plan",
			}),
		).rejects.toBeInstanceOf(BadGatewayException);
		expect(prisma.chatSession.create).not.toHaveBeenCalled();
		expect(prisma.chatMessage.create).not.toHaveBeenCalled();
	});
});

describe("PlannerService.getStatus", () => {
	it("reports healthy when the AI service responds ok", async () => {
		const prisma = makePrisma();
		const service = makeService(prisma);
		vi.stubGlobal("fetch", mockAiResponse({ ok: true, model: "llama3.2" }));

		await expect(service.getStatus()).resolves.toEqual({
			ok: true,
			model: "llama3.2",
		});
	});

	it("reports unhealthy instead of throwing when AI is down", async () => {
		const prisma = makePrisma();
		const service = makeService(prisma);
		vi.stubGlobal(
			"fetch",
			vi.fn(async () => {
				throw new Error("ECONNREFUSED");
			}),
		);

		await expect(service.getStatus()).resolves.toEqual({
			ok: false,
			model: null,
		});
	});
});
