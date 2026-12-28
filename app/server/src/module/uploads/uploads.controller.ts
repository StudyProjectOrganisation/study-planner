import {
	BadRequestException,
	Controller,
	Post,
	UploadedFile,
	UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import type { UploadResponse } from "@study-planner/shared/schema/upload";
import { Session, type UserSession } from "@thallesp/nestjs-better-auth";
import { UploadsService } from "@/module/uploads/uploads.service.js";

@Controller("uploads")
export class UploadsController {
	constructor(private readonly uploadsService: UploadsService) {}

	@Post()
	@UseInterceptors(FileInterceptor("file"))
	create(
		@Session() session: UserSession,
		@UploadedFile() file?: Express.Multer.File,
	): Promise<UploadResponse> {
		if (!file) {
			throw new BadRequestException("File is required");
		}

		return this.uploadsService.create(session.user.id, file);
	}
}
