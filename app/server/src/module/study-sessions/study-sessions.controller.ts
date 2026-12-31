import {
	Body,
	Controller,
	Delete,
	Get,
	HttpCode,
	Param,
	Patch,
	Post,
	Query,
} from "@nestjs/common";
import { idSchema } from "@study-planner/shared/schema/common";
import {
	type CreateStudySession,
	createStudySessionSchema,
	type StudySessionListQuery,
	studySessionListQuerySchema,
	type UpdateStudySession,
	updateStudySessionSchema,
} from "@study-planner/shared/schema/study-session";
import { Session, type UserSession } from "@thallesp/nestjs-better-auth";
import { StudySessionsService } from "@/module/study-sessions/study-sessions.service.js";

@Controller("study-sessions")
export class StudySessionsController {
	constructor(private readonly studySessionsService: StudySessionsService) {}

	@Post()
	create(
		@Session() session: UserSession,
		@Body({ schema: createStudySessionSchema }) body: CreateStudySession,
	) {
		return this.studySessionsService.create(session.user.id, body);
	}

	@Get()
	findAll(
		@Session() session: UserSession,
		@Query({ schema: studySessionListQuerySchema })
		query: StudySessionListQuery,
	) {
		return this.studySessionsService.findAll(session.user.id, query);
	}

	@Get(":id")
	findOne(
		@Session() session: UserSession,
		@Param("id", { schema: idSchema }) id: string,
	) {
		return this.studySessionsService.findOne(session.user.id, id);
	}

	@Patch(":id")
	update(
		@Session() session: UserSession,
		@Param("id", { schema: idSchema }) id: string,
		@Body({ schema: updateStudySessionSchema }) body: UpdateStudySession,
	) {
		return this.studySessionsService.update(session.user.id, id, body);
	}

	@Delete(":id")
	@HttpCode(204)
	async remove(
		@Session() session: UserSession,
		@Param("id", { schema: idSchema }) id: string,
	) {
		await this.studySessionsService.remove(session.user.id, id);
	}
}
