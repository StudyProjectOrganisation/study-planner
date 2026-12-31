import { Injectable, NotFoundException } from "@nestjs/common";
import type {
	CreateSubject,
	SubjectResponse,
	UpdateSubject,
} from "@study-planner/shared/schema/subject";
import { PrismaService } from "@/library/prisma/prisma.service.js";
import type { Subject } from "../../../generated/prisma/client.js";

function toSubjectResponse(subject: Subject): SubjectResponse {
	return {
		id: subject.id,
		name: subject.name,
		color: subject.color,
		userId: subject.userId,
		createdAt: subject.createdAt.toISOString(),
		updatedAt: subject.updatedAt.toISOString(),
	};
}

@Injectable()
export class SubjectsService {
	constructor(private readonly prisma: PrismaService) {}

	async create(userId: string, input: CreateSubject): Promise<SubjectResponse> {
		const subject = await this.prisma.subject.create({
			data: {
				userId,
				name: input.name,
				color: input.color,
			},
		});

		return toSubjectResponse(subject);
	}

	async findAll(userId: string): Promise<SubjectResponse[]> {
		const subjects = await this.prisma.subject.findMany({
			where: { userId },
			orderBy: { createdAt: "desc" },
		});

		return subjects.map(toSubjectResponse);
	}

	async findOne(userId: string, id: string): Promise<SubjectResponse> {
		const subject = await this.prisma.subject.findFirst({
			where: { id, userId },
		});

		if (!subject) {
			throw new NotFoundException("Subject not found");
		}

		return toSubjectResponse(subject);
	}

	async update(
		userId: string,
		id: string,
		input: UpdateSubject,
	): Promise<SubjectResponse> {
		const result = await this.prisma.subject.updateMany({
			where: { id, userId },
			data: {
				...(input.name !== undefined && { name: input.name }),
				...(input.color !== undefined && { color: input.color }),
			},
		});

		if (result.count === 0) {
			throw new NotFoundException("Subject not found");
		}

		return this.findOne(userId, id);
	}

	async remove(userId: string, id: string): Promise<void> {
		const result = await this.prisma.subject.deleteMany({
			where: { id, userId },
		});

		if (result.count === 0) {
			throw new NotFoundException("Subject not found");
		}
	}
}
