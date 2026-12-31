import { Module } from "@nestjs/common";
import { ProgressController } from "@/module/progress/progress.controller.js";
import { ProgressService } from "@/module/progress/progress.service.js";

@Module({
	controllers: [ProgressController],
	providers: [ProgressService],
})
export class ProgressModule {}
