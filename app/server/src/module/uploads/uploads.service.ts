import { rm } from "node:fs/promises";
import { BadRequestException, Injectable } from "@nestjs/common";
import {
	type UploadResponse,
	uploadFileMetadataSchema,
} from "@study-planner/shared/schema/upload";
import { PrismaService } from "@/library/prisma/prisma.service.js";
import type { Upload } from "../../../generated/prisma/client.js";

function toUploadResponse(upload: Upload): UploadResponse {
	return {
		id: upload.id,
		userId: upload.userId,
		originalName: upload.originalName,
		fileName: upload.fileName,
		mimeType: upload.mimeType,
		size: upload.size,
		createdAt: upload.createdAt.toISOString(),
		updatedAt: upload.updatedAt.toISOString(),
	};
}

async function removeUploadedFile(file: Express.Multer.File): Promise<void> {
	if (!file.path) {
		return;
	}

	await rm(file.path, { force: true }).catch(() => undefined);
}

@Injectable()
export class UploadsService {
	constructor(private readonly prisma: PrismaService) {}

	async create(
		userId: string,
		file: Express.Multer.File,
	): Promise<UploadResponse> {
		const metadataResult = uploadFileMetadataSchema.safeParse({
			originalName: file.originalname,
			mimeType: file.mimetype,
			size: file.size,
		});

		if (!metadataResult.success) {
			await removeUploadedFile(file);
			throw new BadRequestException("Invalid file");
		}

		try {
			const upload = await this.prisma.upload.create({
				data: {
					userId,
					originalName: metadataResult.data.originalName,
					fileName: file.filename,
					mimeType: metadataResult.data.mimeType,
					size: metadataResult.data.size,
				},
			});

			return toUploadResponse(upload);
		} catch (error) {
			await removeUploadedFile(file);
			throw error;
		}
	}
}
