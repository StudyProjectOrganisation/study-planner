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
import { idSchema } from "@study-planner/shared/schema/common";
import {
	type CreateSubject,
	createSubjectSchema,
	type UpdateSubject,
	updateSubjectSchema,
} from "@study-planner/shared/schema/subject";
import { Session, type UserSession } from "@thallesp/nestjs-better-auth";
import { SubjectsService } from "@/module/subjects/subjects.service.js";

@Controller("subjects")
export class SubjectsController {
	constructor(private readonly subjectsService: SubjectsService) {}

	@Post()
	create(
		@Session() session: UserSession,
		@Body({ schema: createSubjectSchema }) body: CreateSubject,
	) {
		return this.subjectsService.create(session.user.id, body);
	}

	@Get()
	findAll(@Session() session: UserSession) {
		return this.subjectsService.findAll(session.user.id);
	}

	@Get(":id")
	findOne(
		@Session() session: UserSession,
		@Param("id", { schema: idSchema }) id: string,
	) {
		return this.subjectsService.findOne(session.user.id, id);
	}

	@Patch(":id")
	update(
		@Session() session: UserSession,
		@Param("id", { schema: idSchema }) id: string,
		@Body({ schema: updateSubjectSchema }) body: UpdateSubject,
	) {
		return this.subjectsService.update(session.user.id, id, body);
	}

	@Delete(":id")
	@HttpCode(204)
	async remove(
		@Session() session: UserSession,
		@Param("id", { schema: idSchema }) id: string,
	) {
		await this.subjectsService.remove(session.user.id, id);
	}
}
