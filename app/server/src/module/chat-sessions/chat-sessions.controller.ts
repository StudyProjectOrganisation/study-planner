import {
	Body,
	Controller,
	Delete,
	Get,
	HttpCode,
	Param,
	Patch,
	Post,
} from "@nestjs/common";
import {
	type CreateChatSession,
	createChatSessionSchema,
	type UpdateChatSession,
	updateChatSessionSchema,
} from "@study-planner/shared/schema/chat-session";
import { idSchema } from "@study-planner/shared/schema/common";
import { Session, type UserSession } from "@thallesp/nestjs-better-auth";
import { ChatSessionsService } from "@/module/chat-sessions/chat-sessions.service.js";

@Controller("chat-sessions")
export class ChatSessionsController {
	constructor(private readonly chatSessionsService: ChatSessionsService) {}

	@Post()
	create(
		@Session() session: UserSession,
		@Body({ schema: createChatSessionSchema }) body: CreateChatSession,
	) {
		return this.chatSessionsService.create(session.user.id, body);
	}

	@Get()
	findAll(@Session() session: UserSession) {
		return this.chatSessionsService.findAll(session.user.id);
	}

	@Get(":id")
	findOne(
		@Session() session: UserSession,
		@Param("id", { schema: idSchema }) id: string,
	) {
		return this.chatSessionsService.findOne(session.user.id, id);
	}

	@Patch(":id")
	update(
		@Session() session: UserSession,
		@Param("id", { schema: idSchema }) id: string,
		@Body({ schema: updateChatSessionSchema }) body: UpdateChatSession,
	) {
		return this.chatSessionsService.update(session.user.id, id, body);
	}

	@Delete(":id")
	@HttpCode(204)
	async remove(
		@Session() session: UserSession,
		@Param("id", { schema: idSchema }) id: string,
	) {
		await this.chatSessionsService.remove(session.user.id, id);
	}
}
