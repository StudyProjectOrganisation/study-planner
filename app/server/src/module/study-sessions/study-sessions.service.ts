import {
	BadRequestException,
	Injectable,
	NotFoundException,
} from "@nestjs/common";
import type {
	CreateStudySession,
	StudySessionListQuery,
	StudySessionResponse,
	UpdateStudySession,
} from "@study-planner/shared/schema/study-session";
import { PrismaService } from "@/library/prisma/prisma.service.js";
import type { StudySession } from "../../../generated/prisma/client.js";

function toNullableDate(
	value: string | null | undefined,
): Date | null | undefined {
	if (value === undefined) {
		return undefined;
	}

	return value === null ? null : new Date(value);
}

function toStudySessionResponse(session: StudySession): StudySessionResponse {
	return {
		id: session.id,
		taskId: session.taskId,
		plannedStart: session.plannedStart.toISOString(),
		plannedEnd: session.plannedEnd.toISOString(),
		actualStart: session.actualStart?.toISOString() ?? null,
		actualEnd: session.actualEnd?.toISOString() ?? null,
		notes: session.notes,
		createdAt: session.createdAt.toISOString(),
		updatedAt: session.updatedAt.toISOString(),
	};
}

@Injectable()
export class StudySessionsService {
	constructor(private readonly prisma: PrismaService) {}

	async create(
		userId: string,
		input: CreateStudySession,
	): Promise<StudySessionResponse> {
		await this.assertTaskOwned(userId, input.taskId);
		this.assertPlannedRange(input.plannedStart, input.plannedEnd);

		const session = await this.prisma.studySession.create({
			data: {
				taskId: input.taskId,
				plannedStart: new Date(input.plannedStart),
				plannedEnd: new Date(input.plannedEnd),
				...(input.actualStart !== undefined && {
					actualStart: toNullableDate(input.actualStart),
				}),
				...(input.actualEnd !== undefined && {
					actualEnd: toNullableDate(input.actualEnd),
				}),
				...(input.notes !== undefined && { notes: input.notes }),
			},
		});

		return toStudySessionResponse(session);
	}

	async findAll(
		userId: string,
		query: StudySessionListQuery,
	): Promise<StudySessionResponse[]> {
		const sessions = await this.prisma.studySession.findMany({
			where: {
				task: { subject: { userId } },
				...(query.taskId !== undefined && { taskId: query.taskId }),
			},
			orderBy: { plannedStart: "asc" },
		});

		return sessions.map(toStudySessionResponse);
	}

	async findOne(userId: string, id: string): Promise<StudySessionResponse> {
		const session = await this.prisma.studySession.findFirst({
			where: { id, task: { subject: { userId } } },
		});

		if (!session) {
			throw new NotFoundException("Study session not found");
		}

		return toStudySessionResponse(session);
	}

	async update(
		userId: string,
		id: string,
		input: UpdateStudySession,
	): Promise<StudySessionResponse> {
		if (input.taskId !== undefined) {
			await this.assertTaskOwned(userId, input.taskId);
		}

		const existing = await this.prisma.studySession.findFirst({
			where: { id, task: { subject: { userId } } },
			select: { plannedStart: true, plannedEnd: true },
		});

		if (!existing) {
			throw new NotFoundException("Study session not found");
		}

		const plannedStart =
			input.plannedStart !== undefined
				? new Date(input.plannedStart)
				: existing.plannedStart;
		const plannedEnd =
			input.plannedEnd !== undefined
				? new Date(input.plannedEnd)
				: existing.plannedEnd;
		this.assertPlannedRange(plannedStart, plannedEnd);

		const result = await this.prisma.studySession.updateMany({
			where: { id, task: { subject: { userId } } },
			data: {
				...(input.taskId !== undefined && { taskId: input.taskId }),
				...(input.plannedStart !== undefined && {
					plannedStart: new Date(input.plannedStart),
				}),
				...(input.plannedEnd !== undefined && {
					plannedEnd: new Date(input.plannedEnd),
				}),
				...(input.actualStart !== undefined && {
					actualStart: toNullableDate(input.actualStart),
				}),
				...(input.actualEnd !== undefined && {
					actualEnd: toNullableDate(input.actualEnd),
				}),
				...(input.notes !== undefined && { notes: input.notes }),
			},
		});

		if (result.count === 0) {
			throw new NotFoundException("Study session not found");
		}

		return this.findOne(userId, id);
	}

	async remove(userId: string, id: string): Promise<void> {
		const result = await this.prisma.studySession.deleteMany({
			where: { id, task: { subject: { userId } } },
		});

		if (result.count === 0) {
			throw new NotFoundException("Study session not found");
		}
	}

	private async assertTaskOwned(userId: string, taskId: string): Promise<void> {
		const task = await this.prisma.task.findFirst({
			where: { id: taskId, subject: { userId } },
			select: { id: true },
		});

		if (!task) {
			throw new NotFoundException("Task not found");
		}
	}

	private assertPlannedRange(
		plannedStart: string | Date,
		plannedEnd: string | Date,
	) {
		if (new Date(plannedEnd).getTime() <= new Date(plannedStart).getTime()) {
			throw new BadRequestException("plannedEnd must be after plannedStart");
		}
	}
}
