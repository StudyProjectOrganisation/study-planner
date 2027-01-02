import { BadGatewayException, NotFoundException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PlannerService } from "@/module/planner/planner.service.js";

const USER_ID = "user-1";

function makePrisma() {
	return {
		upload: { findFirst: vi.fn() },
		subject: {
			findFirst: vi.fn(),
			create: vi.fn(),
		},
		task: { create: vi.fn() },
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
