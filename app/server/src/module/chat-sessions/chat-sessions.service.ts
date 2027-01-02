import { Injectable, NotFoundException } from "@nestjs/common";
import type {
	ChatMessageResponse,
	ChatSessionDetailResponse,
	ChatSessionResponse,
	CreateChatSession,
	UpdateChatSession,
} from "@study-planner/shared/schema/chat-session";
import {
	type AssistantMode,
	assistantModeSchema,
	plannerPlanSchema,
} from "@study-planner/shared/schema/planner";
import { PrismaService } from "@/library/prisma/prisma.service.js";
import type {
	ChatMessage,
	ChatSession,
} from "../../../generated/prisma/client.js";

export const DEFAULT_CHAT_TITLE = "New chat";

/** Session title for a fresh conversation: first message, one line, trimmed. */
export function deriveChatTitle(content: string): string {
	const title = content.replace(/\s+/g, " ").trim().slice(0, 80);
	return title || DEFAULT_CHAT_TITLE;
}

function toMode(value: string | null): AssistantMode | null {
	if (!value) {
		return null;
	}
	const parsed = assistantModeSchema.safeParse(value);
	return parsed.success ? parsed.data : null;
}

function parsePlan(planJson: string | null) {
	if (!planJson) {
		return null;
	}
	try {
		const parsed = plannerPlanSchema.safeParse(JSON.parse(planJson));
		return parsed.success ? parsed.data : null;
	} catch {
		return null;
	}
}

function toMessageResponse(message: ChatMessage): ChatMessageResponse {
	return {
		id: message.id,
		sessionId: message.sessionId,
		role: message.role === "ASSISTANT" ? "assistant" : "user",
		content: message.content,
		mode: toMode(message.mode),
		plan: parsePlan(message.planJson),
		subjectId: message.subjectId,
		uploadId: message.uploadId,
		attachmentName: message.attachmentName,
		createdAt: message.createdAt.toISOString(),
	};
}

type ChatSessionWithCount = ChatSession & {
	_count?: { messages: number };
	messages?: ChatMessage[];
};

function toSessionResponse(session: ChatSessionWithCount): ChatSessionResponse {
	return {
		id: session.id,
		userId: session.userId,
		title: session.title,
		mode: toMode(session.mode),
		messageCount: session._count?.messages ?? session.messages?.length ?? 0,
		createdAt: session.createdAt.toISOString(),
		updatedAt: session.updatedAt.toISOString(),
	};
}

@Injectable()
export class ChatSessionsService {
	constructor(private readonly prisma: PrismaService) {}

	async create(
		userId: string,
		input: CreateChatSession,
	): Promise<ChatSessionResponse> {
		const session = await this.prisma.chatSession.create({
			data: {
				userId,
				title: input.title ?? DEFAULT_CHAT_TITLE,
				mode: input.mode ?? null,
			},
			include: { _count: { select: { messages: true } } },
		});

		return toSessionResponse(session);
	}

	async findAll(userId: string): Promise<ChatSessionResponse[]> {
		const sessions = await this.prisma.chatSession.findMany({
			where: { userId },
			orderBy: [{ updatedAt: "desc" }, { createdAt: "desc" }],
			include: { _count: { select: { messages: true } } },
		});

		return sessions.map(toSessionResponse);
	}

	async findOne(
		userId: string,
		id: string,
	): Promise<ChatSessionDetailResponse> {
		const session = await this.prisma.chatSession.findFirst({
			where: { id, userId },
			include: {
				messages: { orderBy: [{ createdAt: "asc" }, { id: "asc" }] },
			},
		});

		if (!session) {
			throw new NotFoundException("Chat session not found");
		}

		const messages = (session.messages ?? []).map(toMessageResponse);

		return {
			...toSessionResponse(session),
			messageCount: messages.length,
			messages,
		};
	}

	async update(
		userId: string,
		id: string,
		input: UpdateChatSession,
	): Promise<ChatSessionResponse> {
		const result = await this.prisma.chatSession.updateMany({
			where: { id, userId },
			data: { title: input.title },
		});

		if (result.count === 0) {
			throw new NotFoundException("Chat session not found");
		}

		const detail = await this.findOne(userId, id);
		const { messages: _messages, ...summary } = detail;
		return summary;
	}

	async remove(userId: string, id: string): Promise<void> {
		const result = await this.prisma.chatSession.deleteMany({
			where: { id, userId },
		});

		if (result.count === 0) {
			throw new NotFoundException("Chat session not found");
		}
	}
}
