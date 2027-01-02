import { Module } from "@nestjs/common";
import { ChatSessionsController } from "@/module/chat-sessions/chat-sessions.controller.js";
import { ChatSessionsService } from "@/module/chat-sessions/chat-sessions.service.js";

@Module({
	controllers: [ChatSessionsController],
	providers: [ChatSessionsService],
})
export class ChatSessionsModule {}
