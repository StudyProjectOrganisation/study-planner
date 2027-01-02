import {
	BadGatewayException,
	Injectable,
	NotFoundException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import {
	type PlannerPlan,
	type PlannerResponse,
	type PlannerStatus,
	type SendPlannerMessage,
} from "@study-planner/shared/schema/planner";
import { PrismaService } from "@/library/prisma/prisma.service.js";
import { deriveChatTitle } from "@/module/chat-sessions/chat-sessions.service.js";

const DEFAULT_SUBJECT_COLOR = "#2b9df4";

type AiPlanPayload = {
	reply: string;
	mode: string;
	title: string | null;
	topics: { title: string; minutes: number }[];
	blocks: {
		id: string;
		kind: "focus" | "break";
		minutes: number;
		topics: { title: string; minutes: number }[];
	}[];
	total_minutes: number;
};

@Injectable()
export class PlannerService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly config: ConfigService,
	) {}

	async getStatus(): Promise<PlannerStatus> {
		try {
			const base = this.aiBaseUrl();
			const response = await fetch(`${base}/health`, {
				signal: AbortSignal.timeout(3000),
			});
			if (!response.ok) {
				throw new Error("AI service unhealthy");
			}
			const body = (await response.json()) as {
				ok?: boolean;
				model?: string | null;
			};
			return {
				ok: body.ok === true,
				model: body.model ?? this.aiModel(),
			};
		} catch {
			return { ok: false, model: null };
		}
	}

	async sendMessage(
		userId: string,
		input: SendPlannerMessage,
	): Promise<PlannerResponse> {
		let pdfPath: string | null = null;
		let attachmentName: string | null = null;

		if (input.uploadId) {
			const upload = await this.prisma.upload.findFirst({
				where: { id: input.uploadId, userId },
				select: { fileName: true, originalName: true },
			});
			if (!upload) {
				throw new NotFoundException("Upload not found");
			}
			pdfPath = upload.fileName;
			attachmentName = upload.originalName;
		}

		if (input.subjectId) {
			const subject = await this.prisma.subject.findFirst({
				where: { id: input.subjectId, userId },
				select: { id: true },
			});
			if (!subject) {
				throw new NotFoundException("Subject not found");
			}
		}

		const existingSession = input.chatSessionId
			? await this.prisma.chatSession.findFirst({
					where: { id: input.chatSessionId, userId },
					select: { id: true },
				})
			: null;
		if (input.chatSessionId && !existingSession) {
			throw new NotFoundException("Chat session not found");
		}

		if (input.existingAssistantMessageId) {
			if (!existingSession) {
				throw new NotFoundException("Chat session not found");
			}
			const existingMessage = await this.prisma.chatMessage.findFirst({
				where: {
					id: input.existingAssistantMessageId,
					sessionId: existingSession.id,
					role: "ASSISTANT",
				},
				select: { id: true },
			});
			if (!existingMessage) {
				throw new NotFoundException("Message not found");
			}
		}

		const history =
			input.history ??
			(existingSession
				? await this.loadHistory(existingSession.id)
				: undefined);
		const payload = await this.callAi({ ...input, history }, pdfPath);
		const plan: PlannerPlan | null = payload.blocks.length
			? {
					title: payload.title ?? "Study plan",
					totalMinutes: payload.total_minutes,
					blocks: payload.blocks,
				}
			: null;

		let subjectId: string | null = null;
		let topicsCreated = 0;

		if (plan && input.applyPlan) {
			const saved = await this.persistPlan(userId, plan, input.subjectId);
			subjectId = saved.subjectId;
			topicsCreated = saved.topicsCreated;
		}

		const persisted = await this.persistTurn(userId, input, {
			existingSessionId: existingSession?.id ?? null,
			attachmentName,
			reply: payload.reply,
			plan,
			subjectId,
		});

		return {
			reply: payload.reply,
			mode: input.mode,
			chatSessionId: persisted.chatSessionId,
			userMessageId: persisted.userMessageId,
			assistantMessageId: persisted.assistantMessageId,
			plan,
			subjectId,
			topicsCreated,
			uploadId: input.uploadId ?? null,
		};
	}

	private async loadHistory(sessionId: string) {
		const messages = await this.prisma.chatMessage.findMany({
			where: { sessionId },
			orderBy: [{ createdAt: "desc" }, { id: "desc" }],
			take: 20,
			select: { role: true, content: true },
		});
		return messages.reverse().map((message) => ({
			role: (message.role === "ASSISTANT" ? "assistant" : "user") as
				| "user"
				| "assistant",
			content: message.content,
		}));
	}

	private async persistTurn(
		userId: string,
		input: SendPlannerMessage,
		turn: {
			existingSessionId: string | null;
			attachmentName: string | null;
			reply: string;
			plan: PlannerPlan | null;
			subjectId: string | null;
		},
	): Promise<{
		chatSessionId: string;
		userMessageId: string | null;
		assistantMessageId: string;
	}> {
		const planJson = turn.plan ? JSON.stringify(turn.plan) : null;

		if (input.existingAssistantMessageId && turn.existingSessionId) {
			await this.prisma.chatMessage.update({
				where: { id: input.existingAssistantMessageId },
				data: {
					content: turn.reply,
					mode: input.mode,
					planJson,
					subjectId: turn.subjectId,
					uploadId: input.uploadId ?? null,
				},
			});
			await this.prisma.chatSession.update({
				where: { id: turn.existingSessionId },
				data: { mode: input.mode },
			});
			return {
				chatSessionId: turn.existingSessionId,
				userMessageId: null,
				assistantMessageId: input.existingAssistantMessageId,
			};
		}

		const session = turn.existingSessionId
			? await this.prisma.chatSession.update({
					where: { id: turn.existingSessionId },
					data: { mode: input.mode },
					select: { id: true },
				})
			: await this.prisma.chatSession.create({
					data: {
						userId,
						title: deriveChatTitle(input.message),
						mode: input.mode,
					},
					select: { id: true },
				});

		const userMessage = await this.prisma.chatMessage.create({
			data: {
				sessionId: session.id,
				role: "USER",
				content: input.message,
				mode: input.mode,
				uploadId: input.uploadId ?? null,
				attachmentName: turn.attachmentName,
			},
			select: { id: true },
		});
		const assistantMessage = await this.prisma.chatMessage.create({
			data: {
				sessionId: session.id,
				role: "ASSISTANT",
				content: turn.reply,
				mode: input.mode,
				planJson,
				subjectId: turn.subjectId,
				uploadId: input.uploadId ?? null,
			},
			select: { id: true },
		});

		return {
			chatSessionId: session.id,
			userMessageId: userMessage.id,
			assistantMessageId: assistantMessage.id,
		};
	}

	private aiBaseUrl(): string {
		return (
			(this.config.get<string>("app.aiServiceUrl") as string | undefined) ??
			"http://127.0.0.1:8001"
		).replace(/\/$/, "");
	}

	private aiModel(): string {
		return (
			(this.config.get<string>("app.aiModel") as string | undefined) ??
			"llama3.2"
		);
	}

	private async callAi(
		input: SendPlannerMessage,
		pdfPath: string | null,
	): Promise<AiPlanPayload> {
		const base = this.aiBaseUrl();
		const isPlan = input.mode !== "qa";
		let response: Response;
		try {
			response = await fetch(`${base}${isPlan ? "/plan" : "/answer"}`, {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({
					message: input.message,
					mode: input.mode,
					history: input.history ?? [],
					pdf_path: pdfPath,
				}),
				signal: AbortSignal.timeout(120_000),
			});
		} catch {
			throw new BadGatewayException(
				"The planner assistant is not running right now. In Docker it starts automatically with the app; locally, start it from app/ai/planner_service.py and try again.",
			);
		}

		if (!response.ok) {
			throw new BadGatewayException(
				"The planner assistant could not build that plan. Please try again.",
			);
		}

		return (await response.json()) as AiPlanPayload;
	}

	private async persistPlan(
		userId: string,
		plan: PlannerPlan,
		existingSubjectId?: string,
	): Promise<{ subjectId: string; topicsCreated: number }> {
		const subjectId =
			existingSubjectId ??
			(
				await this.prisma.subject.create({
					data: {
						userId,
						name: plan.title.slice(0, 100),
						color: DEFAULT_SUBJECT_COLOR,
					},
					select: { id: true },
				})
			).id;

		const topics = plan.blocks
			.filter((block) => block.kind === "focus")
			.flatMap((block) => block.topics);

		for (const topic of topics) {
			await this.prisma.task.create({
				data: {
					subjectId,
					title: topic.title.slice(0, 200),
					estimatedMinutes: topic.minutes,
					status: "TODO",
				},
			});
		}

		return { subjectId, topicsCreated: topics.length };
	}
}
