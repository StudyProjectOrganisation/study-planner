import { Module } from "@nestjs/common";
import { TasksController } from "@/module/tasks/tasks.controller.js";
import { TasksService } from "@/module/tasks/tasks.service.js";

@Module({
	controllers: [TasksController],
	providers: [TasksService],
})
export class TasksModule {}
