import { NotFoundException } from "@nestjs/common";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PrismaService } from "@/library/prisma/prisma.service.js";
import { SubjectsService } from "@/module/subjects/subjects.service.js";

const createdAt = new Date("2026-01-01T10:00:00.000Z");
const updatedAt = new Date("2026-01-02T10:00:00.000Z");

function createSubjectRecord() {
	return {
		id: "11111111-1111-4111-8111-111111111111",
		name: "Math",
		color: "#ff0000",
		userId: "user-1",
		createdAt,
		updatedAt,
	};
}

describe("SubjectsService", () => {
	let service: SubjectsService;
	let prisma: {
		subject: {
			create: ReturnType<typeof vi.fn>;
			findMany: ReturnType<typeof vi.fn>;
			findFirst: ReturnType<typeof vi.fn>;
			updateMany: ReturnType<typeof vi.fn>;
			deleteMany: ReturnType<typeof vi.fn>;
		};
	};

	beforeEach(() => {
		prisma = {
			subject: {
				create: vi.fn(),
				findMany: vi.fn(),
				findFirst: vi.fn(),
				updateMany: vi.fn(),
				deleteMany: vi.fn(),
			},
		};
		service = new SubjectsService(prisma as unknown as PrismaService);
	});

	it("creates a subject owned by the current user", async () => {
		prisma.subject.create.mockResolvedValue(createSubjectRecord());

		const result = await service.create("user-1", {
			name: "Math",
			color: "#ff0000",
		});

		expect(prisma.subject.create).toHaveBeenCalledWith({
			data: { userId: "user-1", name: "Math", color: "#ff0000" },
		});
		expect(result).toEqual({
			id: "11111111-1111-4111-8111-111111111111",
			name: "Math",
			color: "#ff0000",
			userId: "user-1",
			createdAt: "2026-01-01T10:00:00.000Z",
			updatedAt: "2026-01-02T10:00:00.000Z",
		});
	});

	it("returns only the current user's subjects", async () => {
		prisma.subject.findMany.mockResolvedValue([createSubjectRecord()]);

		await service.findAll("user-1");

		expect(prisma.subject.findMany).toHaveBeenCalledWith({
			where: { userId: "user-1" },
			orderBy: { createdAt: "desc" },
		});
	});

	it("throws NotFound when a subject does not belong to the user", async () => {
		prisma.subject.findFirst.mockResolvedValue(null);

		await expect(
			service.findOne("user-1", "11111111-1111-4111-8111-111111111111"),
		).rejects.toBeInstanceOf(NotFoundException);
	});

	it("throws NotFound when updating a missing subject", async () => {
		prisma.subject.updateMany.mockResolvedValue({ count: 0 });

		await expect(
			service.update("user-1", "11111111-1111-4111-8111-111111111111", {
				name: "Physics",
			}),
		).rejects.toBeInstanceOf(NotFoundException);
	});

	it("throws NotFound when deleting a missing subject", async () => {
		prisma.subject.deleteMany.mockResolvedValue({ count: 0 });

		await expect(
			service.remove("user-1", "11111111-1111-4111-8111-111111111111"),
		).rejects.toBeInstanceOf(NotFoundException);
	});
});
