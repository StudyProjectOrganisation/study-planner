import {
	Body,
	Controller,
	Delete,
	Get,
	HttpCode,
	Param,
	Patch,
	Post,
	Query,
} from "@nestjs/common";
import { idSchema } from "@study-planner/shared/schema/common";
import {
	type CreateTask,
	createTaskSchema,
	type TaskListQuery,
	taskListQuerySchema,
	type UpdateTask,
	updateTaskSchema,
} from "@study-planner/shared/schema/task";
import { Session, type UserSession } from "@thallesp/nestjs-better-auth";
import { TasksService } from "@/module/tasks/tasks.service.js";

@Controller("tasks")
export class TasksController {
	constructor(private readonly tasksService: TasksService) {}

	@Post()
	create(
		@Session() session: UserSession,
		@Body({ schema: createTaskSchema }) body: CreateTask,
	) {
		return this.tasksService.create(session.user.id, body);
	}

	@Get()
	findAll(
		@Session() session: UserSession,
		@Query({ schema: taskListQuerySchema }) query: TaskListQuery,
	) {
		return this.tasksService.findAll(session.user.id, query);
	}

	@Get(":id")
	findOne(
		@Session() session: UserSession,
		@Param("id", { schema: idSchema }) id: string,
	) {
		return this.tasksService.findOne(session.user.id, id);
	}

	@Patch(":id")
	update(
		@Session() session: UserSession,
		@Param("id", { schema: idSchema }) id: string,
		@Body({ schema: updateTaskSchema }) body: UpdateTask,
	) {
		return this.tasksService.update(session.user.id, id, body);
	}

	@Delete(":id")
	@HttpCode(204)
	async remove(
		@Session() session: UserSession,
		@Param("id", { schema: idSchema }) id: string,
	) {
		await this.tasksService.remove(session.user.id, id);
	}
}
