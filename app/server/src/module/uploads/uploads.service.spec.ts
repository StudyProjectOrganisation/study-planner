import { mkdtemp, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { BadRequestException } from "@nestjs/common";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { PrismaService } from "@/library/prisma/prisma.service.js";
import { UploadsService } from "@/module/uploads/uploads.service.js";

const uploadId = "11111111-1111-4111-8111-111111111111";
const userId = "user-1";
const createdAt = new Date("2026-01-01T10:00:00.000Z");
const updatedAt = new Date("2026-01-02T10:00:00.000Z");

function createFile(
	path: string,
	overrides: Partial<Express.Multer.File> = {},
): Express.Multer.File {
	return {
		fieldname: "file",
		originalname: "notes.pdf",
		encoding: "7bit",
		mimetype: "application/pdf",
		size: 5,
		destination: "/tmp",
		filename: "stored.pdf",
		path,
		buffer: Buffer.alloc(0),
		stream: null as never,
		...overrides,
	};
}

describe("UploadsService", () => {
	let service: UploadsService;
	let prisma: {
		upload: {
			create: ReturnType<typeof vi.fn>;
		};
	};
	let tempDir: string;

	beforeEach(async () => {
		tempDir = await mkdtemp(join(tmpdir(), "study-planner-uploads-"));
		prisma = {
			upload: { create: vi.fn() },
		};
		service = new UploadsService(prisma as unknown as PrismaService);
	});

	afterEach(async () => {
		await rm(tempDir, { recursive: true, force: true });
	});

	it("stores upload metadata for the current user", async () => {
		prisma.upload.create.mockResolvedValue({
			id: uploadId,
			userId,
			originalName: "notes.pdf",
			fileName: "stored.pdf",
			mimeType: "application/pdf",
			size: 5,
			createdAt,
			updatedAt,
		});

		const result = await service.create(
			userId,
			createFile(join(tempDir, "stored.pdf")),
		);

		expect(prisma.upload.create).toHaveBeenCalledWith({
			data: {
				userId,
				originalName: "notes.pdf",
				fileName: "stored.pdf",
				mimeType: "application/pdf",
				size: 5,
			},
		});
		expect(result).toEqual({
			id: uploadId,
			userId,
			originalName: "notes.pdf",
			fileName: "stored.pdf",
			mimeType: "application/pdf",
			size: 5,
			createdAt: "2026-01-01T10:00:00.000Z",
			updatedAt: "2026-01-02T10:00:00.000Z",
		});
	});

	it("removes the stored file when database persistence fails", async () => {
		const filePath = join(tempDir, "stored.pdf");
		await writeFile(filePath, "hello");
		prisma.upload.create.mockRejectedValue(new Error("database unavailable"));

		await expect(service.create(userId, createFile(filePath))).rejects.toThrow(
			"database unavailable",
		);

		await expect(stat(filePath)).rejects.toThrow();
	});

	it("rejects unsupported file metadata and removes the stored file", async () => {
		const filePath = join(tempDir, "stored.exe");
		await writeFile(filePath, "hello");

		await expect(
			service.create(
				userId,
				createFile(filePath, {
					originalname: "virus.exe",
					mimetype: "application/x-msdownload",
				}),
			),
		).rejects.toBeInstanceOf(BadRequestException);
		expect(prisma.upload.create).not.toHaveBeenCalled();
		await expect(stat(filePath)).rejects.toThrow();
	});
});
