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

		if (input.uploadId) {
			const upload = await this.prisma.upload.findFirst({
				where: { id: input.uploadId, userId },
				select: { fileName: true },
			});
			if (!upload) {
				throw new NotFoundException("Upload not found");
			}
			pdfPath = upload.fileName;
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

		const payload = await this.callAi(input, pdfPath);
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

		return {
			reply: payload.reply,
			mode: input.mode,
			plan,
			subjectId,
			topicsCreated,
			uploadId: input.uploadId ?? null,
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
