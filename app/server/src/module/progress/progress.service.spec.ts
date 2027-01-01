import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { PrismaService } from "@/library/prisma/prisma.service.js";
import { ProgressService } from "@/module/progress/progress.service.js";

const subjectId1 = "55555555-5555-4555-8555-555555555555";
const subjectId2 = "66666666-6666-4666-8666-666666666666";
const subjectId3 = "77777777-7777-4777-8777-777777777777";

function date(iso: string): Date {
	return new Date(iso);
}

describe("ProgressService", () => {
	let service: ProgressService;
	let prisma: {
		subject: { findMany: ReturnType<typeof vi.fn> };
	};

	beforeEach(() => {
		vi.useFakeTimers();
		vi.setSystemTime(new Date("2026-02-15T12:00:00.000Z"));
		prisma = {
			subject: { findMany: vi.fn() },
		};
		service = new ProgressService(prisma as unknown as PrismaService);
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it("derives overall and per-course progress from subjects, tasks and sessions", async () => {
		prisma.subject.findMany.mockResolvedValue([
			{
				id: subjectId1,
				name: "Linear Algebra",
				color: "#2b9df4",
				tasks: [
					{
						id: "11111111-1111-4111-8111-111111111111",
						title: "Eigenvalues",
						status: "DONE",
						estimatedMinutes: 45,
						completedAt: date("2026-01-20T09:00:00.000Z"),
						dueAt: null,
						studySessions: [
							{
								plannedStart: date("2026-01-19T09:00:00.000Z"),
								plannedEnd: date("2026-01-19T10:00:00.000Z"),
								actualStart: null,
								actualEnd: null,
							},
						],
					},
					{
						id: "22222222-2222-4222-8222-222222222222",
						title: "Determinants",
						status: "TODO",
						estimatedMinutes: 30,
						completedAt: null,
						dueAt: date("2020-01-05T09:00:00.000Z"),
						studySessions: [],
					},
				],
			},
			{
				id: subjectId2,
				name: "Physics",
				color: "#ff7a18",
				tasks: [
					{
						id: "33333333-3333-4333-8333-333333333333",
						title: "PCA",
						status: "IN_PROGRESS",
						estimatedMinutes: 60,
						completedAt: null,
						dueAt: null,
						studySessions: [
							{
								plannedStart: date("2026-02-01T09:00:00.000Z"),
								plannedEnd: date("2026-02-01T10:00:00.000Z"),
								actualStart: date("2026-02-01T09:00:00.000Z"),
								actualEnd: date("2026-02-01T09:45:00.000Z"),
							},
						],
					},
					{
						id: "44444444-4444-4444-8444-444444444444",
						title: "Newton's laws",
						status: "TODO",
						estimatedMinutes: 45,
						completedAt: null,
						dueAt: date("2999-01-05T09:00:00.000Z"),
						studySessions: [],
					},
				],
			},
			{
				id: subjectId3,
				name: "Databases",
				color: "#6d5cff",
				tasks: [],
			},
		]);

		const result = await service.getProgress("user-1");

		expect(prisma.subject.findMany).toHaveBeenCalledWith(
			expect.objectContaining({ where: { userId: "user-1" } }),
		);
		expect(result).toEqual({
			hasCourses: true,
			totalTopics: 4,
			doneTopics: 1,
			inProgressTopics: 1,
			todoTopics: 2,
			percent: 25,
			// Only the completed Eigenvalues estimate counts.
			doneEstimatedMinutes: 45,
			// Only PCA's session has actuals (45 min); Eigenvalues' planned-only
			// session contributes planned minutes but no studied minutes.
			studiedMinutes: 45,
			plannedSessionMinutes: 120,
			sessionCount: 2,
			courses: [
				{
					id: subjectId1,
					label: "Linear Algebra",
					color: "#2b9df4",
					totalTopics: 2,
					doneTopics: 1,
					inProgressTopics: 0,
					percent: 50,
					estimatedMinutes: 75,
					studiedMinutes: 0,
				},
				{
					id: subjectId2,
					label: "Physics",
					color: "#ff7a18",
					totalTopics: 2,
					doneTopics: 0,
					inProgressTopics: 1,
					percent: 0,
					estimatedMinutes: 105,
					studiedMinutes: 45,
				},
			],
			recentCompleted: [
				{
					id: "11111111-1111-4111-8111-111111111111",
					title: "Eigenvalues",
					subjectName: "Linear Algebra",
					completedAt: "2026-01-20T09:00:00.000Z",
				},
			],
			overdueTopics: [
				{
					id: "22222222-2222-4222-8222-222222222222",
					title: "Determinants",
					subjectName: "Linear Algebra",
					dueAt: "2020-01-05T09:00:00.000Z",
				},
			],
		});
	});

	it("returns zeros with hasCourses false when the user has no subjects", async () => {
		prisma.subject.findMany.mockResolvedValue([]);

		const result = await service.getProgress("user-1");

		expect(result).toEqual({
			hasCourses: false,
			totalTopics: 0,
			doneTopics: 0,
			inProgressTopics: 0,
			todoTopics: 0,
			percent: 0,
			doneEstimatedMinutes: 0,
			studiedMinutes: 0,
			plannedSessionMinutes: 0,
			sessionCount: 0,
			courses: [],
			recentCompleted: [],
			overdueTopics: [],
		});
	});

	it("reports hasCourses with no courses listed when subjects have no tasks", async () => {
		prisma.subject.findMany.mockResolvedValue([
			{ id: subjectId3, name: "Databases", color: "#6d5cff", tasks: [] },
		]);

		const result = await service.getProgress("user-1");

		expect(result.hasCourses).toBe(true);
		expect(result.totalTopics).toBe(0);
		expect(result.courses).toEqual([]);
	});
});
