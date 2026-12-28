import { Injectable, NotFoundException } from "@nestjs/common";
import type {
	CreateTask,
	TaskListQuery,
	TaskResponse,
	UpdateTask,
} from "@study-planner/shared/schema/task";
import { PrismaService } from "@/library/prisma/prisma.service.js";
import type { Task } from "../../../generated/prisma/client.js";

function toNullableDate(
	value: string | null | undefined,
): Date | null | undefined {
	if (value === undefined) {
		return undefined;
	}

	return value === null ? null : new Date(value);
}

function toTaskResponse(task: Task): TaskResponse {
	return {
		id: task.id,
		subjectId: task.subjectId,
		title: task.title,
		description: task.description,
		dueAt: task.dueAt?.toISOString() ?? null,
		priority: task.priority,
		status: task.status,
		estimatedMinutes: task.estimatedMinutes,
		completedAt: task.completedAt?.toISOString() ?? null,
		createdAt: task.createdAt.toISOString(),
		updatedAt: task.updatedAt.toISOString(),
	};
}

@Injectable()
export class TasksService {
	constructor(private readonly prisma: PrismaService) {}

	async create(userId: string, input: CreateTask): Promise<TaskResponse> {
		await this.assertSubjectOwned(userId, input.subjectId);

		const task = await this.prisma.task.create({
			data: {
				subjectId: input.subjectId,
				title: input.title,
				...(input.description !== undefined && {
					description: input.description,
				}),
				...(input.dueAt !== undefined && {
					dueAt: toNullableDate(input.dueAt),
				}),
				...(input.priority !== undefined && { priority: input.priority }),
				...(input.status !== undefined && { status: input.status }),
				...(input.estimatedMinutes !== undefined && {
					estimatedMinutes: input.estimatedMinutes,
				}),
				...(input.completedAt !== undefined && {
					completedAt: toNullableDate(input.completedAt),
				}),
			},
		});

		return toTaskResponse(task);
	}

	async findAll(userId: string, query: TaskListQuery): Promise<TaskResponse[]> {
		const tasks = await this.prisma.task.findMany({
			where: {
				subject: { userId },
				...(query.subjectId !== undefined && { subjectId: query.subjectId }),
				...(query.status !== undefined && { status: query.status }),
				...(query.priority !== undefined && { priority: query.priority }),
			},
			orderBy: [{ dueAt: "asc" }, { createdAt: "desc" }],
		});

		return tasks.map(toTaskResponse);
	}

	async findOne(userId: string, id: string): Promise<TaskResponse> {
		const task = await this.prisma.task.findFirst({
			where: { id, subject: { userId } },
		});

		if (!task) {
			throw new NotFoundException("Task not found");
		}

		return toTaskResponse(task);
	}

	async update(
		userId: string,
		id: string,
		input: UpdateTask,
	): Promise<TaskResponse> {
		if (input.subjectId !== undefined) {
			await this.assertSubjectOwned(userId, input.subjectId);
		}

		const result = await this.prisma.task.updateMany({
			where: { id, subject: { userId } },
			data: {
				...(input.subjectId !== undefined && { subjectId: input.subjectId }),
				...(input.title !== undefined && { title: input.title }),
				...(input.description !== undefined && {
					description: input.description,
				}),
				...(input.dueAt !== undefined && {
					dueAt: toNullableDate(input.dueAt),
				}),
				...(input.priority !== undefined && { priority: input.priority }),
				...(input.status !== undefined && { status: input.status }),
				...(input.estimatedMinutes !== undefined && {
					estimatedMinutes: input.estimatedMinutes,
				}),
				...(input.completedAt !== undefined && {
					completedAt: toNullableDate(input.completedAt),
				}),
			},
		});

		if (result.count === 0) {
			throw new NotFoundException("Task not found");
		}

		return this.findOne(userId, id);
	}

	async remove(userId: string, id: string): Promise<void> {
		const result = await this.prisma.task.deleteMany({
			where: { id, subject: { userId } },
		});

		if (result.count === 0) {
			throw new NotFoundException("Task not found");
		}
	}

	private async assertSubjectOwned(
		userId: string,
		subjectId: string,
	): Promise<void> {
		const subject = await this.prisma.subject.findFirst({
			where: { id: subjectId, userId },
			select: { id: true },
		});

		if (!subject) {
			throw new NotFoundException("Subject not found");
		}
	}
}
