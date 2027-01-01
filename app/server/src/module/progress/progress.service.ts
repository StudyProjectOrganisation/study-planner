import { Injectable } from "@nestjs/common";
import type {
	ProgressCourse,
	ProgressResponse,
} from "@study-planner/shared/schema/progress";
import { PrismaService } from "@/library/prisma/prisma.service.js";

type SessionRange = {
	plannedStart: Date;
	plannedEnd: Date;
	actualStart: Date | null;
	actualEnd: Date | null;
};

function rangeMinutes(start: Date, end: Date): number {
	const minutes = (end.getTime() - start.getTime()) / 60_000;
	return minutes > 0 ? Math.round(minutes) : 0;
}

function plannedMinutes(session: SessionRange): number {
	return rangeMinutes(session.plannedStart, session.plannedEnd);
}

// Studied time only counts sessions with both actuals recorded.
function actualMinutes(session: SessionRange): number {
	if (!session.actualStart || !session.actualEnd) {
		return 0;
	}
	return rangeMinutes(session.actualStart, session.actualEnd);
}

function percentOf(done: number, total: number): number {
	return total === 0 ? 0 : Math.round((done / total) * 100);
}

@Injectable()
export class ProgressService {
	constructor(private readonly prisma: PrismaService) {}

	async getProgress(userId: string): Promise<ProgressResponse> {
		const subjects = await this.prisma.subject.findMany({
			where: { userId },
			orderBy: { createdAt: "asc" },
			include: {
				tasks: {
					select: {
						id: true,
						title: true,
						status: true,
						estimatedMinutes: true,
						completedAt: true,
						dueAt: true,
						studySessions: {
							select: {
								plannedStart: true,
								plannedEnd: true,
								actualStart: true,
								actualEnd: true,
							},
						},
					},
				},
			},
		});

		const now = new Date();
		let totalTopics = 0;
		let doneTopics = 0;
		let inProgressTopics = 0;
		let todoTopics = 0;
		let doneEstimatedMinutes = 0;
		let studiedMinutes = 0;
		let plannedSessionMinutes = 0;
		let sessionCount = 0;

		const courses: ProgressCourse[] = [];
		const recentCompleted: ProgressResponse["recentCompleted"] = [];
		const overdueTopics: ProgressResponse["overdueTopics"] = [];

		for (const subject of subjects) {
			let courseDone = 0;
			let courseInProgress = 0;
			let courseEstimatedMinutes = 0;
			let courseStudiedMinutes = 0;

			for (const task of subject.tasks) {
				totalTopics += 1;
				courseEstimatedMinutes += task.estimatedMinutes ?? 0;

				if (task.status === "DONE") {
					doneTopics += 1;
					doneEstimatedMinutes += task.estimatedMinutes ?? 0;
					courseDone += 1;
					if (task.completedAt) {
						recentCompleted.push({
							id: task.id,
							title: task.title,
							subjectName: subject.name,
							completedAt: task.completedAt.toISOString(),
						});
					}
				} else {
					if (task.status === "IN_PROGRESS") {
						inProgressTopics += 1;
						courseInProgress += 1;
					} else {
						todoTopics += 1;
					}

					if (task.dueAt && task.dueAt.getTime() < now.getTime()) {
						overdueTopics.push({
							id: task.id,
							title: task.title,
							subjectName: subject.name,
							dueAt: task.dueAt.toISOString(),
						});
					}
				}

				for (const session of task.studySessions) {
					sessionCount += 1;
					plannedSessionMinutes += plannedMinutes(session);
					const studied = actualMinutes(session);
					studiedMinutes += studied;
					courseStudiedMinutes += studied;
				}
			}

			if (subject.tasks.length > 0) {
				courses.push({
					id: subject.id,
					label: subject.name,
					color: subject.color,
					totalTopics: subject.tasks.length,
					doneTopics: courseDone,
					inProgressTopics: courseInProgress,
					percent: percentOf(courseDone, subject.tasks.length),
					estimatedMinutes: courseEstimatedMinutes,
					studiedMinutes: courseStudiedMinutes,
				});
			}
		}

		recentCompleted.sort(
			(a, b) =>
				new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime(),
		);
		overdueTopics.sort(
			(a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime(),
		);

		return {
			hasCourses: subjects.length > 0,
			totalTopics,
			doneTopics,
			inProgressTopics,
			todoTopics,
			percent: percentOf(doneTopics, totalTopics),
			doneEstimatedMinutes,
			studiedMinutes,
			plannedSessionMinutes,
			sessionCount,
			courses,
			recentCompleted,
			overdueTopics,
		};
	}
}
