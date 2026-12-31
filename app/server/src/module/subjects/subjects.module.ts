import { Module } from "@nestjs/common";
import { SubjectsController } from "@/module/subjects/subjects.controller.js";
import { SubjectsService } from "@/module/subjects/subjects.service.js";

@Module({
	controllers: [SubjectsController],
	providers: [SubjectsService],
})
export class SubjectsModule {}
