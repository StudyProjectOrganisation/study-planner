import { NotFoundException } from "@nestjs/common";
import { describe, expect, it, vi } from "vitest";
import {
	ChatSessionsService,
	deriveChatTitle,
} from "@/module/chat-sessions/chat-sessions.service.js";

const USER_ID = "user-1";
const SESSION_ID = "11111111-1111-4111-8111-111111111111";
const MESSAGE_ID = "22222222-2222-4222-8222-222222222222";
const now = new Date("2026-01-01T10:00:00.000Z");

function makePrisma() {
	return {
		chatSession: {
			create: vi.fn(),
			findMany: vi.fn(),
			findFirst: vi.fn(),
			updateMany: vi.fn(),
			deleteMany: vi.fn(),
		},
	};
}

function makeService(prisma: ReturnType<typeof makePrisma>) {
	return new ChatSessionsService(prisma as never);
}

const storedSession = {
	id: SESSION_ID,
	userId: USER_ID,
	title: "Eigenvalues plan",
	mode: "exam-plan",
	createdAt: now,
	updatedAt: now,
	_count: { messages: 2 },
};

describe("deriveChatTitle", () => {
	it("collapses whitespace and truncates to 80 characters", () => {
		expect(deriveChatTitle("  Plan   my\n exam  ")).toBe("Plan my exam");
		expect(deriveChatTitle("x".repeat(100))).toHaveLength(80);
		expect(deriveChatTitle("   ")).toBe("New chat");
	});
});

describe("ChatSessionsService.create", () => {
	it("creates a session with a default title for the session user", async () => {
		const prisma = makePrisma();
		prisma.chatSession.create.mockResolvedValue({
			...storedSession,
			title: "New chat",
			mode: null,
			_count: { messages: 0 },
		});
		const service = makeService(prisma);

		const result = await service.create(USER_ID, {});

		expect(result.title).toBe("New chat");
		expect(result.messageCount).toBe(0);
		expect(prisma.chatSession.create).toHaveBeenCalledWith(
			expect.objectContaining({
				data: { userId: USER_ID, title: "New chat", mode: null },
			}),
		);
	});
});

describe("ChatSessionsService.findAll", () => {
	it("lists only the session user's chats, most recent first", async () => {
		const prisma = makePrisma();
		prisma.chatSession.findMany.mockResolvedValue([storedSession]);
		const service = makeService(prisma);

		const result = await service.findAll(USER_ID);

		expect(result).toHaveLength(1);
		expect(result[0]?.messageCount).toBe(2);
		expect(prisma.chatSession.findMany).toHaveBeenCalledWith(
			expect.objectContaining({
				where: { userId: USER_ID },
				orderBy: [{ updatedAt: "desc" }, { createdAt: "desc" }],
			}),
		);
	});
});

describe("ChatSessionsService.findOne", () => {
	it("returns the session with messages mapped to the shared contract", async () => {
		const prisma = makePrisma();
		const plan = {
			title: "Linear Algebra",
			totalMinutes: 45,
			blocks: [
				{
					id: "focus-1",
					kind: "focus",
					minutes: 45,
					topics: [{ title: "Eigenvalues", minutes: 45 }],
				},
			],
		};
		prisma.chatSession.findFirst.mockResolvedValue({
			...storedSession,
			_count: undefined,
			messages: [
				{
					id: MESSAGE_ID,
					sessionId: SESSION_ID,
					role: "USER",
					content: "Plan eigenvalues",
					mode: "exam-plan",
					planJson: null,
					subjectId: null,
					uploadId: null,
					attachmentName: null,
					createdAt: now,
				},
				{
					id: "33333333-3333-4333-8333-333333333333",
					sessionId: SESSION_ID,
					role: "ASSISTANT",
					content: "Here is your plan.",
					mode: "exam-plan",
					planJson: JSON.stringify(plan),
					subjectId: null,
					uploadId: null,
					attachmentName: null,
					createdAt: now,
				},
			],
		});
		const service = makeService(prisma);

		const result = await service.findOne(USER_ID, SESSION_ID);

		expect(result.messageCount).toBe(2);
		expect(result.messages[0]).toMatchObject({
			role: "user",
			content: "Plan eigenvalues",
		});
		expect(result.messages[1]?.role).toBe("assistant");
		expect(result.messages[1]?.plan).toEqual(plan);
	});

	it("throws NotFound for another user's session", async () => {
		const prisma = makePrisma();
		prisma.chatSession.findFirst.mockResolvedValue(null);
		const service = makeService(prisma);

		await expect(service.findOne(USER_ID, SESSION_ID)).rejects.toBeInstanceOf(
			NotFoundException,
		);
	});
});

describe("ChatSessionsService.update / remove", () => {
	it("renames the session and returns the summary", async () => {
		const prisma = makePrisma();
		prisma.chatSession.updateMany.mockResolvedValue({ count: 1 });
		prisma.chatSession.findFirst.mockResolvedValue({
			...storedSession,
			title: "Renamed",
			_count: undefined,
			messages: [],
		});
		const service = makeService(prisma);

		const result = await service.update(USER_ID, SESSION_ID, {
			title: "Renamed",
		});

		expect(result.title).toBe("Renamed");
		expect(result.messageCount).toBe(0);
	});

	it("throws NotFound when renaming or deleting a missing session", async () => {
		const prisma = makePrisma();
		prisma.chatSession.updateMany.mockResolvedValue({ count: 0 });
		prisma.chatSession.deleteMany.mockResolvedValue({ count: 0 });
		const service = makeService(prisma);

		await expect(
			service.update(USER_ID, SESSION_ID, { title: "Renamed" }),
		).rejects.toBeInstanceOf(NotFoundException);
		await expect(service.remove(USER_ID, SESSION_ID)).rejects.toBeInstanceOf(
			NotFoundException,
		);
	});

	it("deletes only the session user's session", async () => {
		const prisma = makePrisma();
		prisma.chatSession.deleteMany.mockResolvedValue({ count: 1 });
		const service = makeService(prisma);

		await expect(service.remove(USER_ID, SESSION_ID)).resolves.toBeUndefined();
		expect(prisma.chatSession.deleteMany).toHaveBeenCalledWith({
			where: { id: SESSION_ID, userId: USER_ID },
		});
	});
});
