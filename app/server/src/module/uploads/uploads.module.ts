import { Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { MulterModule } from "@nestjs/platform-express";
import { UploadsController } from "@/module/uploads/uploads.controller.js";
import { createUploadsMulterOptions } from "@/module/uploads/uploads.multer.js";
import { UploadsService } from "@/module/uploads/uploads.service.js";

@Module({
	imports: [
		MulterModule.registerAsync({
			inject: [ConfigService],
			useFactory: (configService: ConfigService) => {
				const { uploadsDir, maxUploadFileSizeBytes } =
					configService.getOrThrow<{
						uploadsDir: string;
						maxUploadFileSizeBytes: number;
					}>("app");

				return createUploadsMulterOptions({
					uploadsDir,
					maxUploadFileSizeBytes,
				});
			},
		}),
	],
	controllers: [UploadsController],
	providers: [UploadsService],
})
export class UploadsModule {}
