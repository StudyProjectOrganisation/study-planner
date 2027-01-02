import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { appConfig, authConfig } from "@/config/config.js";
import { LibraryModule } from "@/library/library.module.js";
import { AppController } from "@/module/app.controller.js";
import { AppService } from "@/module/app.service.js";
import { ChatSessionsModule } from "@/module/chat-sessions/chat-sessions.module.js";
import { DashboardModule } from "@/module/dashboard/dashboard.module.js";
import { PlannerModule } from "@/module/planner/planner.module.js";
import { ProgressModule } from "@/module/progress/progress.module.js";
import { StudySessionsModule } from "@/module/study-sessions/study-sessions.module.js";
import { SubjectsModule } from "@/module/subjects/subjects.module.js";
import { TasksModule } from "@/module/tasks/tasks.module.js";
import { UploadsModule } from "@/module/uploads/uploads.module.js";

@Module({
	imports: [
		ConfigModule.forRoot({
			isGlobal: true,
			load: [appConfig, authConfig],
		}),
		LibraryModule,
		ChatSessionsModule,
		DashboardModule,
		PlannerModule,
		ProgressModule,
		SubjectsModule,
		TasksModule,
		StudySessionsModule,
		UploadsModule,
	],
	controllers: [AppController],
	providers: [AppService],
})
export class AppModule {}
