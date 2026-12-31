import { strictObject } from "@study-planner/shared/library/zod";
import { idSchema, timestampSchema } from "@study-planner/shared/schema/common";
import { z } from "zod";

export const createSubjectSchema = strictObject({
	name: z.string().trim().min(1).max(100),
	color: z.string().trim().min(1).max(50),
});
export type CreateSubject = z.infer<typeof createSubjectSchema>;

export const updateSubjectSchema = createSubjectSchema
	.partial()
	.refine((value) => Object.keys(value).length > 0, {
		message: "At least one field must be provided",
	});
export type UpdateSubject = z.infer<typeof updateSubjectSchema>;

export const subjectResponseSchema = strictObject({
	id: idSchema,
	name: z.string(),
	color: z.string(),
	userId: idSchema,
	createdAt: timestampSchema,
	updatedAt: timestampSchema,
});
export type SubjectResponse = z.infer<typeof subjectResponseSchema>;
