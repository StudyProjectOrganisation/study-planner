import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { INestApplication } from "@nestjs/common";
import { MulterModule } from "@nestjs/platform-express";
import { Test } from "@nestjs/testing";
import type { NextFunction, Request, Response } from "express";
import request from "supertest";
import type { App } from "supertest/types.js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { StandardSchemaValidationPipe } from "@/library/nestjs-zod/nestjs-zod.js";
import { UploadsController } from "@/module/uploads/uploads.controller.js";
import { createUploadsMulterOptions } from "@/module/uploads/uploads.multer.js";
import { UploadsService } from "@/module/uploads/uploads.service.js";

const uploadId = "11111111-1111-4111-8111-111111111111";

describe("UploadsController", () => {
	let app: INestApplication<App>;
	let tempDir: string;
	const uploadsService = {
		create: vi.fn(),
	};

	beforeEach(async () => {
		vi.clearAllMocks();
		tempDir = await mkdtemp(join(tmpdir(), "study-planner-uploads-"));
		uploadsService.create.mockImplementation(
			(userId: string, file: Express.Multer.File) =>
				Promise.resolve({
					id: uploadId,
					userId,
					originalName: file.originalname,
					fileName: file.filename,
					mimeType: file.mimetype,
					size: file.size,
					createdAt: "2026-01-01T10:00:00.000Z",
					updatedAt: "2026-01-01T10:00:00.000Z",
				}),
		);

		const moduleRef = await Test.createTestingModule({
			imports: [
				MulterModule.register(
					createUploadsMulterOptions({
						uploadsDir: tempDir,
						maxUploadFileSizeBytes: 1024,
					}),
				),
			],
			controllers: [UploadsController],
			providers: [UploadsService],
		})
			.overrideProvider(UploadsService)
			.useValue(uploadsService)
			.compile();

		app = moduleRef.createNestApplication();
		app.use((req: Request, _res: Response, next: NextFunction) => {
			(req as Request & { session: unknown }).session = {
				user: { id: "user-1" },
			};
			next();
		});
		app.useGlobalPipes(new StandardSchemaValidationPipe());
		await app.init();
	});

	afterEach(async () => {
		await app.close();
		await rm(tempDir, { recursive: true, force: true });
	});

	it("requires a file", async () => {
		await request(app.getHttpServer()).post("/uploads").expect(400);
		expect(uploadsService.create).not.toHaveBeenCalled();
	});

	it.each([
		["image/jpeg", "photo.jpg"],
		["image/png", "diagram.png"],
		["image/svg+xml", "graphic.svg"],
		["image/webp", "image.webp"],
		["application/pdf", "notes.pdf"],
		[
			"application/vnd.openxmlformats-officedocument.wordprocessingml.document",
			"essay.docx",
		],
		[
			"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
			"grades.xlsx",
		],
		[
			"application/vnd.openxmlformats-officedocument.presentationml.presentation",
			"slides.pptx",
		],
		["text/plain", "notes.txt"],
		["text/csv", "data.csv"],
	])("accepts %s files", async (contentType, filename) => {
		const response = await request(app.getHttpServer())
			.post("/uploads")
			.attach("file", Buffer.from("content"), { filename, contentType })
			.expect(201);

		expect(response.body).toMatchObject({
			id: uploadId,
			userId: "user-1",
			originalName: filename,
			mimeType: contentType,
			size: 7,
		});
		expect(uploadsService.create).toHaveBeenCalledWith(
			"user-1",
			expect.objectContaining({
				originalname: filename,
				mimetype: contentType,
				size: 7,
			}),
		);
		expect(await readdir(tempDir)).toHaveLength(1);
	});

	it("rejects unsupported file types and writes nothing", async () => {
		await request(app.getHttpServer())
			.post("/uploads")
			.attach("file", Buffer.from("content"), {
				filename: "program.exe",
				contentType: "application/x-msdownload",
			})
			.expect(400);

		expect(uploadsService.create).not.toHaveBeenCalled();
		expect(await readdir(tempDir)).toHaveLength(0);
	});

	it("rejects files larger than the configured limit", async () => {
		await request(app.getHttpServer())
			.post("/uploads")
			.attach("file", Buffer.alloc(2048), {
				filename: "large.pdf",
				contentType: "application/pdf",
			})
			.expect(413);

		expect(uploadsService.create).not.toHaveBeenCalled();
	});
});
