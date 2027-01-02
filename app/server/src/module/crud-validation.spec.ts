import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import type { NextFunction, Request, Response } from "express";
import request from "supertest";
import type { App } from "supertest/types.js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { StandardSchemaValidationPipe } from "@/library/nestjs-zod/nestjs-zod.js";
import { ChatSessionsController } from "@/module/chat-sessions/chat-sessions.controller.js";
import { ChatSessionsService } from "@/module/chat-sessions/chat-sessions.service.js";
import { DashboardController } from "@/module/dashboard/dashboard.controller.js";
import { DashboardService } from "@/module/dashboard/dashboard.service.js";
import { StudySessionsController } from "@/module/study-sessions/study-sessions.controller.js";
import { StudySessionsService } from "@/module/study-sessions/study-sessions.service.js";
import { SubjectsController } from "@/module/subjects/subjects.controller.js";
import { SubjectsService } from "@/module/subjects/subjects.service.js";
import { TasksController } from "@/module/tasks/tasks.controller.js";
import { TasksService } from "@/module/tasks/tasks.service.js";

const subjectId = "11111111-1111-4111-8111-111111111111";
const taskId = "22222222-2222-4222-8222-222222222222";

describe("CRUD endpoint validation", () => {
	let app: INestApplication<App>;
	const subjectsService = {
		create: vi.fn(),
		findAll: vi.fn(),
		findOne: vi.fn(),
		update: vi.fn(),
		remove: vi.fn(),
	};
	const tasksService = {
		create: vi.fn(),
		findAll: vi.fn(),
		findOne: vi.fn(),
		update: vi.fn(),
		remove: vi.fn(),
	};
	const studySessionsService = {
		create: vi.fn(),
		findAll: vi.fn(),
		findOne: vi.fn(),
		update: vi.fn(),
		remove: vi.fn(),
	};
	const dashboardService = {
		getWeek: vi.fn(),
	};
	const chatSessionsService = {
		create: vi.fn(),
		findAll: vi.fn(),
		findOne: vi.fn(),
		update: vi.fn(),
		remove: vi.fn(),
	};

	beforeEach(async () => {
		vi.clearAllMocks();
		const moduleRef = await Test.createTestingModule({
			controllers: [
				SubjectsController,
				TasksController,
				StudySessionsController,
				DashboardController,
				ChatSessionsController,
			],
			providers: [
				SubjectsService,
				TasksService,
				StudySessionsService,
				DashboardService,
				ChatSessionsService,
			],
		})
			.overrideProvider(SubjectsService)
			.useValue(subjectsService)
			.overrideProvider(TasksService)
			.useValue(tasksService)
			.overrideProvider(StudySessionsService)
			.useValue(studySessionsService)
			.overrideProvider(DashboardService)
			.useValue(dashboardService)
			.overrideProvider(ChatSessionsService)
			.useValue(chatSessionsService)
			.compile();

		app = moduleRef.createNestApplication();
		app.use((req: Request, _res: Response, next: NextFunction) => {
			(req as Request & { session: unknown }).session = {
				user: { id: "user-1" },
			};
			next();
		});
		app.useGlobalPipes(new StandardSchemaValidationPipe());
		await app.init();
	});

	afterEach(async () => {
		await app.close();
	});

	it("validates and creates a subject for the session user", async () => {
		subjectsService.create.mockResolvedValue({
			id: subjectId,
			name: "Math",
			color: "#ff0000",
			userId: "user-1",
			createdAt: "2026-01-01T10:00:00.000Z",
			updatedAt: "2026-01-01T10:00:00.000Z",
		});

		await request(app.getHttpServer())
			.post("/subjects")
			.send({ name: "  Math  ", color: "#ff0000" })
			.expect(201);

		expect(subjectsService.create).toHaveBeenCalledWith("user-1", {
			name: "Math",
			color: "#ff0000",
		});
	});

	it("rejects invalid subject input", async () => {
		await request(app.getHttpServer())
			.post("/subjects")
			.send({ name: "Math", color: "#ff0000", userId: "attacker" })
			.expect(400);
		expect(subjectsService.create).not.toHaveBeenCalled();
	});

	it("rejects an empty update", async () => {
		await request(app.getHttpServer())
			.patch(`/tasks/${taskId}`)
			.send({})
			.expect(400);
		expect(tasksService.update).not.toHaveBeenCalled();
	});

	it("rejects invalid ids and invalid date ranges", async () => {
		await request(app.getHttpServer()).get("/subjects/not-a-uuid").expect(400);
		await request(app.getHttpServer())
			.post("/study-sessions")
			.send({
				taskId,
				plannedStart: "2026-01-01T11:00:00.000Z",
				plannedEnd: "2026-01-01T10:00:00.000Z",
			})
			.expect(400);
		expect(studySessionsService.create).not.toHaveBeenCalled();
	});

	it("returns the dashboard week for the session user", async () => {
		dashboardService.getWeek.mockResolvedValue({
			weekStart: "2026-02-02",
			weekLabel: "Week 6",
			days: [],
			topicGroups: [],
			focusBlocks: [],
		});

		await request(app.getHttpServer())
			.get("/dashboard/week?date=2026-02-02")
			.expect(200)
			.expect((res) => {
				expect(res.body.weekLabel).toBe("Week 6");
			});

		expect(dashboardService.getWeek).toHaveBeenCalledWith("user-1", {
			date: "2026-02-02",
		});
	});

	it("rejects an invalid dashboard date", async () => {
		await request(app.getHttpServer())
			.get("/dashboard/week?date=not-a-date")
			.expect(400);
		expect(dashboardService.getWeek).not.toHaveBeenCalled();
	});

	it("returns 400 for invalid task filters", async () => {
		await request(app.getHttpServer()).get("/tasks?status=INVALID").expect(400);
		expect(tasksService.findAll).not.toHaveBeenCalled();
	});

	it("creates, renames, and deletes a chat session for the session user", async () => {
		chatSessionsService.create.mockResolvedValue({
			id: subjectId,
			userId: "user-1",
			title: "Eigenvalues",
			mode: "exam-plan",
			messageCount: 0,
			createdAt: "2026-01-01T10:00:00.000Z",
			updatedAt: "2026-01-01T10:00:00.000Z",
		});
		chatSessionsService.update.mockResolvedValue({
			id: subjectId,
			userId: "user-1",
			title: "Renamed",
			mode: "exam-plan",
			messageCount: 0,
			createdAt: "2026-01-01T10:00:00.000Z",
			updatedAt: "2026-01-01T10:00:00.000Z",
		});
		chatSessionsService.remove.mockResolvedValue(undefined);

		await request(app.getHttpServer())
			.post("/chat-sessions")
			.send({ title: "  Eigenvalues  ", mode: "exam-plan" })
			.expect(201);
		expect(chatSessionsService.create).toHaveBeenCalledWith("user-1", {
			title: "Eigenvalues",
			mode: "exam-plan",
		});

		await request(app.getHttpServer())
			.patch(`/chat-sessions/${subjectId}`)
			.send({ title: "Renamed" })
			.expect(200);
		expect(chatSessionsService.update).toHaveBeenCalledWith(
			"user-1",
			subjectId,
			{ title: "Renamed" },
		);

		await request(app.getHttpServer())
			.delete(`/chat-sessions/${subjectId}`)
			.expect(204);
		expect(chatSessionsService.remove).toHaveBeenCalledWith(
			"user-1",
			subjectId,
		);
	});

	it("rejects invalid chat session input and ids", async () => {
		await request(app.getHttpServer())
			.post("/chat-sessions")
			.send({ title: "   " })
			.expect(400);
		await request(app.getHttpServer())
			.post("/chat-sessions")
			.send({ userId: "attacker" })
			.expect(400);
		await request(app.getHttpServer())
			.get("/chat-sessions/not-a-uuid")
			.expect(400);
		await request(app.getHttpServer())
			.patch(`/chat-sessions/${subjectId}`)
			.send({})
			.expect(400);
		expect(chatSessionsService.create).not.toHaveBeenCalled();
		expect(chatSessionsService.update).not.toHaveBeenCalled();
	});
});
