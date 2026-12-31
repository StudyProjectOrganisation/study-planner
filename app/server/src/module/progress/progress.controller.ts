import { Controller, Get } from "@nestjs/common";
import { Session, type UserSession } from "@thallesp/nestjs-better-auth";
import { ProgressService } from "@/module/progress/progress.service.js";

@Controller("progress")
export class ProgressController {
	constructor(private readonly progressService: ProgressService) {}

	@Get()
	find(@Session() session: UserSession) {
		return this.progressService.getProgress(session.user.id);
	}
}
