import { Body, Controller, Get, Post } from "@nestjs/common";
import {
	type PlannerResponse,
	type PlannerStatus,
	type SendPlannerMessage,
	sendPlannerMessageSchema,
} from "@study-planner/shared/schema/planner";
import { Session, type UserSession } from "@thallesp/nestjs-better-auth";
import { PlannerService } from "@/module/planner/planner.service.js";

@Controller("planner")
export class PlannerController {
	constructor(private readonly plannerService: PlannerService) {}

	@Get("status")
	status(): Promise<PlannerStatus> {
		return this.plannerService.getStatus();
	}

	@Post("messages")
	sendMessage(
		@Session() session: UserSession,
		@Body({ schema: sendPlannerMessageSchema }) body: SendPlannerMessage,
	): Promise<PlannerResponse> {
		return this.plannerService.sendMessage(session.user.id, body);
	}
}
