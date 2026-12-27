import { NotFoundException } from "@nestjs/common";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PrismaService } from "@/library/prisma/prisma.service.js";
import { TasksService } from "@/module/tasks/tasks.service.js";

const subjectId = "11111111-1111-4111-8111-111111111111";
const taskId = "22222222-2222-4222-8222-222222222222";
const createdAt = new Date("2026-01-01T10:00:00.000Z");
const updatedAt = new Date("2026-01-02T10:00:00.000Z");

function createTaskRecord() {
	return {
		id: taskId,
		subjectId,
		title: "Algebra",
		description: null,
		dueAt: null,
		priority: "MEDIUM",
		status: "TODO",
		estimatedMinutes: 30,
		completedAt: null,
		createdAt,
		updatedAt,
	};
}

describe("TasksService", () => {
	let service: TasksService;
	let prisma: {
		subject: { findFirst: ReturnType<typeof vi.fn> };
		task: {
			create: ReturnType<typeof vi.fn>;
			findMany: ReturnType<typeof vi.fn>;
			findFirst: ReturnType<typeof vi.fn>;
			updateMany: ReturnType<typeof vi.fn>;
			deleteMany: ReturnType<typeof vi.fn>;
		};
	};

	beforeEach(() => {
		prisma = {
			subject: { findFirst: vi.fn() },
			task: {
				create: vi.fn(),
				findMany: vi.fn(),
				findFirst: vi.fn(),
				updateMany: vi.fn(),
				deleteMany: vi.fn(),
			},
		};
		service = new TasksService(prisma as unknown as PrismaService);
	});

	it("creates a task only when the subject belongs to the user", async () => {
		prisma.subject.findFirst.mockResolvedValue({ id: subjectId });
		prisma.task.create.mockResolvedValue(createTaskRecord());

		const result = await service.create("user-1", {
			subjectId,
			title: "Algebra",
		});

		expect(prisma.subject.findFirst).toHaveBeenCalledWith({
			where: { id: subjectId, userId: "user-1" },
			select: { id: true },
		});
		expect(prisma.task.create).toHaveBeenCalledWith({
			data: { subjectId, title: "Algebra" },
		});
		expect(result.dueAt).toBeNull();
	});

	it("rejects creating a task in another user's subject", async () => {
		prisma.subject.findFirst.mockResolvedValue(null);

		await expect(
			service.create("user-1", { subjectId, title: "Algebra" }),
		).rejects.toBeInstanceOf(NotFoundException);
		expect(prisma.task.create).not.toHaveBeenCalled();
	});

	it("filters tasks by the current user and query parameters", async () => {
		prisma.task.findMany.mockResolvedValue([]);

		await service.findAll("user-1", {
			subjectId,
			status: "TODO",
			priority: "MEDIUM",
		});

		expect(prisma.task.findMany).toHaveBeenCalledWith({
			where: {
				subject: { userId: "user-1" },
				subjectId,
				status: "TODO",
				priority: "MEDIUM",
			},
			orderBy: [{ dueAt: "asc" }, { createdAt: "desc" }],
		});
	});

	it("rejects moving a task to another user's subject", async () => {
		prisma.subject.findFirst.mockResolvedValue(null);

		await expect(
			service.update("user-1", taskId, { subjectId }),
		).rejects.toBeInstanceOf(NotFoundException);
		expect(prisma.task.updateMany).not.toHaveBeenCalled();
	});

	it("throws NotFound when a task is not owned by the user", async () => {
		prisma.task.findFirst.mockResolvedValue(null);

		await expect(service.findOne("user-1", taskId)).rejects.toBeInstanceOf(
			NotFoundException,
		);
	});
});
