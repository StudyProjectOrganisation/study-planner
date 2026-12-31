import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { extname } from "node:path";
import { BadRequestException } from "@nestjs/common";
import type { MulterModuleOptions } from "@nestjs/platform-express";
import { uploadMimeTypeSchema } from "@study-planner/shared/schema/upload";
import multer from "multer";

interface UploadsMulterConfig {
	uploadsDir: string;
	maxUploadFileSizeBytes: number;
}

export function createUploadsMulterOptions({
	uploadsDir,
	maxUploadFileSizeBytes,
}: UploadsMulterConfig): MulterModuleOptions {
	mkdirSync(uploadsDir, { recursive: true });

	return {
		storage: multer.diskStorage({
			destination: uploadsDir,
			filename: (_request, file, callback) => {
				const extension = extname(file.originalname)
					.toLowerCase()
					.replace(/[^a-z0-9.]/g, "")
					.slice(0, 16);
				callback(null, `${randomUUID()}${extension}`);
			},
		}),
		limits: {
			fileSize: maxUploadFileSizeBytes,
			files: 1,
		},
		fileFilter: (_request, file, callback) => {
			const result = uploadMimeTypeSchema.safeParse(file.mimetype);

			if (!result.success) {
				callback(
					new BadRequestException(`Unsupported file type: ${file.mimetype}`),
				);
				return;
			}

			callback(null, true);
		},
	};
}
