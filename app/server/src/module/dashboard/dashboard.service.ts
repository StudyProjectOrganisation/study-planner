import { Injectable } from "@nestjs/common";
import type {
	DashboardFocusBlock,
	DashboardWeekDay,
	DashboardWeekQuery,
	DashboardWeekResponse,
} from "@study-planner/shared/schema/dashboard";
import { PrismaService } from "@/library/prisma/prisma.service.js";

const DISPLAYED_WEEKDAYS = 5;
const BREAK_MINUTES = 15;
const DAY_MS = 24 * 60 * 60 * 1000;

function startOfWeekUtc(date: Date): Date {
	const start = new Date(
		Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
	);
	// getUTCDay(): 0 = Sunday … 6 = Saturday. Shift back to Monday.
	const daysSinceMonday = (start.getUTCDay() + 6) % 7;
	start.setUTCDate(start.getUTCDate() - daysSinceMonday);
	return start;
}

function addDays(date: Date, days: number): Date {
	const result = new Date(date);
	result.setUTCDate(result.getUTCDate() + days);
	return result;
}

function toDateKey(date: Date): string {
	return date.toISOString().slice(0, 10);
}

function isoWeekNumber(monday: Date): number {
	// The Thursday of a week always falls in that week's ISO week number.
	const thursday = addDays(monday, 3);
	const januaryFirst = new Date(Date.UTC(thursday.getUTCFullYear(), 0, 1));
	const dayOfYear =
		Math.floor((thursday.getTime() - januaryFirst.getTime()) / DAY_MS) + 1;
	return Math.ceil(dayOfYear / 7);
}

@Injectable()
export class DashboardService {
	constructor(private readonly prisma: PrismaService) {}

	async getWeek(
		userId: string,
		query: DashboardWeekQuery,
	): Promise<DashboardWeekResponse> {
		const anchor = query.date
			? new Date(`${query.date}T00:00:00.000Z`)
			: new Date();
		const monday = startOfWeekUtc(anchor);
		const nextMonday = addDays(monday, 7);

		const [sessions, subjects] = await Promise.all([
			this.prisma.studySession.findMany({
				where: {
					task: { subject: { userId } },
					plannedStart: { gte: monday, lt: nextMonday },
				},
				orderBy: { plannedStart: "asc" },
				include: { task: { include: { subject: true } } },
			}),
			this.prisma.subject.findMany({
				where: { userId },
				orderBy: { createdAt: "asc" },
				include: {
					tasks: {
						where: { status: { not: "DONE" } },
						orderBy: { createdAt: "asc" },
						select: { id: true, title: true },
					},
				},
			}),
		]);

		const days: DashboardWeekDay[] = Array.from(
			{ length: DISPLAYED_WEEKDAYS },
			(_, index) => ({ date: toDateKey(addDays(monday, index)), blocks: [] }),
		);
		const dayByDate = new Map(days.map((day) => [day.date, day]));

		for (const session of sessions) {
			const day = dayByDate.get(toDateKey(session.plannedStart));
			if (!day) {
				continue;
			}

			day.blocks.push({
				id: session.id,
				title: session.task.title,
				minutes: Math.max(
					0,
					Math.round(
						(session.plannedEnd.getTime() - session.plannedStart.getTime()) /
							60000,
					),
				),
				subjectName: session.task.subject.name,
				subjectColor: session.task.subject.color,
				taskId: session.taskId,
				subjectId: session.task.subject.id,
			});
		}

		const topicGroups = subjects
			.filter((subject) => subject.tasks.length > 0)
			.map((subject) => {
				const seenTopicIds = new Set<string>();
				const topics = subject.tasks.filter((task) => {
					if (seenTopicIds.has(task.id)) {
						return false;
					}
					seenTopicIds.add(task.id);
					return true;
				});
				return {
					id: subject.id,
					label: subject.name,
					color: subject.color,
					topics,
				};
			});

		const firstDayWithBlocks = days.find((day) => day.blocks.length > 0);
		const counts = { focus: 0, break: 0 };
		const focusBlocks: DashboardFocusBlock[] = firstDayWithBlocks
			? firstDayWithBlocks.blocks
					.flatMap((block, index) =>
						index === 0
							? [{ kind: "focus" as const, minutes: block.minutes }]
							: [
									{ kind: "break" as const, minutes: BREAK_MINUTES },
									{ kind: "focus" as const, minutes: block.minutes },
								],
					)
					.map((block) => {
						counts[block.kind] += 1;
						return { id: `${block.kind}-${counts[block.kind]}`, ...block };
					})
			: [];

		return {
			weekStart: toDateKey(monday),
			weekLabel: `Week ${isoWeekNumber(monday)}`,
			days,
			topicGroups,
			focusBlocks,
		};
	}
}
