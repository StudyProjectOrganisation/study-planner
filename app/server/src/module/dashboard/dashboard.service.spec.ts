import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { PrismaService } from "@/library/prisma/prisma.service.js";
import { DashboardService } from "@/module/dashboard/dashboard.service.js";

const sessionId1 = "11111111-1111-4111-8111-111111111111";
const sessionId2 = "22222222-2222-4222-8222-222222222222";
const sessionId3 = "33333333-3333-4333-8333-333333333333";
const sessionId4 = "44444444-4444-4444-8444-444444444444";
const subjectId1 = "55555555-5555-4555-8555-555555555555";
const subjectId2 = "66666666-6666-4666-8666-666666666666";
const taskId1 = "77777777-7777-4777-8777-777777777777";
const taskId2 = "88888888-8888-4888-8888-888888888888";
const taskId3 = "99999999-9999-4999-8999-999999999999";

function sessionRow(
	id: string,
	title: string,
	plannedStart: string,
	plannedEnd: string,
	subjectName: string,
	subjectColor: string,
	taskId: string,
	subjectId: string,
) {
	return {
		id,
		taskId,
		plannedStart: new Date(plannedStart),
		plannedEnd: new Date(plannedEnd),
		task: {
			title,
			subject: { id: subjectId, name: subjectName, color: subjectColor },
		},
	};
}

describe("DashboardService", () => {
	let service: DashboardService;
	let prisma: {
		studySession: { findMany: ReturnType<typeof vi.fn> };
		subject: { findMany: ReturnType<typeof vi.fn> };
	};

	beforeEach(() => {
		prisma = {
			studySession: { findMany: vi.fn() },
			subject: { findMany: vi.fn() },
		};
		service = new DashboardService(prisma as unknown as PrismaService);
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it("groups the week's sessions by weekday with titles, minutes and subject colors", async () => {
		prisma.studySession.findMany.mockResolvedValue([
			sessionRow(
				sessionId1,
				"Eigenvalues",
				"2026-02-02T09:00:00.000Z",
				"2026-02-02T09:45:00.000Z",
				"Linear systems",
				"#2b9df4",
				taskId1,
				subjectId1,
			),
			sessionRow(
				sessionId2,
				"Gradient descent",
				"2026-02-02T10:00:00.000Z",
				"2026-02-02T10:45:00.000Z",
				"Models & data",
				"#25e0b8",
				taskId2,
				subjectId2,
			),
			sessionRow(
				sessionId3,
				"SQL joins",
				"2026-02-04T09:00:00.000Z",
				"2026-02-04T10:00:00.000Z",
				"Databases",
				"#6d5cff",
				taskId3,
				subjectId2,
			),
			// Saturday sessions fall outside the displayed Mon-Fri week.
			sessionRow(
				sessionId4,
				"Weekend review",
				"2026-02-07T09:00:00.000Z",
				"2026-02-07T09:45:00.000Z",
				"Linear systems",
				"#2b9df4",
				taskId1,
				subjectId1,
			),
		]);
		prisma.subject.findMany.mockResolvedValue([
			{
				id: subjectId1,
				name: "Linear systems",
				color: "#2b9df4",
				tasks: [
					{ id: taskId1, title: "Eigenvalues" },
					{ id: taskId2, title: "Diagonalization" },
					{ id: taskId1, title: "Eigenvalues" },
				],
			},
			{ id: subjectId2, name: "Empty subject", color: "#ff7a18", tasks: [] },
		]);

		const result = await service.getWeek("user-1", {
			date: "2026-02-04",
		});

		expect(result.weekStart).toBe("2026-02-02");
		expect(result.weekLabel).toBe("Week 6");
		expect(result.days.map((day) => day.date)).toEqual([
			"2026-02-02",
			"2026-02-03",
			"2026-02-04",
			"2026-02-05",
			"2026-02-06",
		]);
		expect(result.days[0].blocks).toEqual([
			{
				id: sessionId1,
				title: "Eigenvalues",
				minutes: 45,
				subjectName: "Linear systems",
				subjectColor: "#2b9df4",
				taskId: taskId1,
				subjectId: subjectId1,
			},
			{
				id: sessionId2,
				title: "Gradient descent",
				minutes: 45,
				subjectName: "Models & data",
				subjectColor: "#25e0b8",
				taskId: taskId2,
				subjectId: subjectId2,
			},
		]);
		expect(result.days[2].blocks).toEqual([
			{
				id: sessionId3,
				title: "SQL joins",
				minutes: 60,
				subjectName: "Databases",
				subjectColor: "#6d5cff",
				taskId: taskId3,
				subjectId: subjectId2,
			},
		]);
		expect(result.days[1].blocks).toEqual([]);
		expect(result.topicGroups).toEqual([
			{
				id: subjectId1,
				label: "Linear systems",
				color: "#2b9df4",
				topics: [
					{ id: taskId1, title: "Eigenvalues" },
					{ id: taskId2, title: "Diagonalization" },
				],
			},
		]);
		expect(result.focusBlocks).toEqual([
			{ id: "focus-1", kind: "focus", minutes: 45 },
			{ id: "break-1", kind: "break", minutes: 15 },
			{ id: "focus-2", kind: "focus", minutes: 45 },
		]);
	});

	it("scopes both queries to the session user and the requested week", async () => {
		prisma.studySession.findMany.mockResolvedValue([]);
		prisma.subject.findMany.mockResolvedValue([]);

		await service.getWeek("user-1", { date: "2026-02-02" });

		expect(prisma.studySession.findMany).toHaveBeenCalledWith(
			expect.objectContaining({
				where: {
					task: { subject: { userId: "user-1" } },
					plannedStart: {
						gte: new Date("2026-02-02T00:00:00.000Z"),
						lt: new Date("2026-02-09T00:00:00.000Z"),
					},
				},
			}),
		);
		expect(prisma.subject.findMany).toHaveBeenCalledWith(
			expect.objectContaining({ where: { userId: "user-1" } }),
		);
	});

	it("returns empty days, groups and focus blocks when nothing is planned", async () => {
		prisma.studySession.findMany.mockResolvedValue([]);
		prisma.subject.findMany.mockResolvedValue([]);

		const result = await service.getWeek("user-1", {
			date: "2026-02-02",
		});

		expect(result.days).toHaveLength(5);
		expect(result.days.every((day) => day.blocks.length === 0)).toBe(true);
		expect(result.topicGroups).toEqual([]);
		expect(result.focusBlocks).toEqual([]);
	});

	it("defaults to the current week when no date is given", async () => {
		vi.useFakeTimers();
		vi.setSystemTime(new Date("2026-02-04T12:00:00.000Z"));
		prisma.studySession.findMany.mockResolvedValue([]);
		prisma.subject.findMany.mockResolvedValue([]);

		const result = await service.getWeek("user-1", {});

		expect(result.weekStart).toBe("2026-02-02");
		expect(result.weekLabel).toBe("Week 6");
	});
});
