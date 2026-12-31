import { Module } from "@nestjs/common";
import { StudySessionsController } from "@/module/study-sessions/study-sessions.controller.js";
import { StudySessionsService } from "@/module/study-sessions/study-sessions.service.js";

@Module({
	controllers: [StudySessionsController],
	providers: [StudySessionsService],
})
export class StudySessionsModule {}
