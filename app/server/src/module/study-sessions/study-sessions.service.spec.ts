import { BadRequestException, NotFoundException } from "@nestjs/common";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PrismaService } from "@/library/prisma/prisma.service.js";
import { StudySessionsService } from "@/module/study-sessions/study-sessions.service.js";

const taskId = "11111111-1111-4111-8111-111111111111";
const sessionId = "22222222-2222-4222-8222-222222222222";
const plannedStart = "2026-01-01T10:00:00.000Z";
const plannedEnd = "2026-01-01T11:00:00.000Z";

describe("StudySessionsService", () => {
	let service: StudySessionsService;
	let prisma: {
		task: { findFirst: ReturnType<typeof vi.fn> };
		studySession: {
			create: ReturnType<typeof vi.fn>;
			findMany: ReturnType<typeof vi.fn>;
			findFirst: ReturnType<typeof vi.fn>;
			updateMany: ReturnType<typeof vi.fn>;
			deleteMany: ReturnType<typeof vi.fn>;
		};
	};

	beforeEach(() => {
		prisma = {
			task: { findFirst: vi.fn() },
			studySession: {
				create: vi.fn(),
				findMany: vi.fn(),
				findFirst: vi.fn(),
				updateMany: vi.fn(),
				deleteMany: vi.fn(),
			},
		};
		service = new StudySessionsService(prisma as unknown as PrismaService);
	});

	it("rejects creating a session for another user's task", async () => {
		prisma.task.findFirst.mockResolvedValue(null);

		await expect(
			service.create("user-1", {
				taskId,
				plannedStart,
				plannedEnd,
			}),
		).rejects.toBeInstanceOf(NotFoundException);
		expect(prisma.studySession.create).not.toHaveBeenCalled();
	});

	it("rejects a session whose planned end is before its start", async () => {
		prisma.task.findFirst.mockResolvedValue({ id: taskId });

		await expect(
			service.create("user-1", {
				taskId,
				plannedStart,
				plannedEnd: "2026-01-01T09:00:00.000Z",
			}),
		).rejects.toBeInstanceOf(BadRequestException);
		expect(prisma.studySession.create).not.toHaveBeenCalled();
	});

	it("validates the merged range when updating a session", async () => {
		prisma.studySession.findFirst.mockResolvedValue({
			plannedStart: new Date(plannedStart),
			plannedEnd: new Date(plannedEnd),
		});

		await expect(
			service.update("user-1", sessionId, {
				plannedStart: "2026-01-01T12:00:00.000Z",
			}),
		).rejects.toBeInstanceOf(BadRequestException);
		expect(prisma.studySession.updateMany).not.toHaveBeenCalled();
	});

	it("throws NotFound when a session is not owned by the user", async () => {
		prisma.studySession.findFirst.mockResolvedValue(null);

		await expect(service.findOne("user-1", sessionId)).rejects.toBeInstanceOf(
			NotFoundException,
		);
	});

	it("filters sessions by the current user and task", async () => {
		prisma.studySession.findMany.mockResolvedValue([]);

		await service.findAll("user-1", { taskId });

		expect(prisma.studySession.findMany).toHaveBeenCalledWith({
			where: { task: { subject: { userId: "user-1" } }, taskId },
			orderBy: { plannedStart: "asc" },
		});
	});
});
