import { strictObject } from "@study-planner/shared/library/zod";
import { idSchema, timestampSchema } from "@study-planner/shared/schema/common";
import { z } from "zod";

const studySessionFields = {
	taskId: idSchema,
	plannedStart: timestampSchema,
	plannedEnd: timestampSchema,
	actualStart: timestampSchema.nullable().optional(),
	actualEnd: timestampSchema.nullable().optional(),
	notes: z.string().trim().max(5000).nullable().optional(),
};

function hasValidPlannedRange(value: {
	plannedStart?: string;
	plannedEnd?: string;
}) {
	if (!value.plannedStart || !value.plannedEnd) {
		return true;
	}

	return (
		new Date(value.plannedEnd).getTime() >
		new Date(value.plannedStart).getTime()
	);
}

export const createStudySessionSchema = strictObject(studySessionFields).refine(
	hasValidPlannedRange,
	{
		message: "plannedEnd must be after plannedStart",
		path: ["plannedEnd"],
	},
);
export type CreateStudySession = z.infer<typeof createStudySessionSchema>;

export const updateStudySessionSchema = strictObject(studySessionFields)
	.partial()
	.refine((value) => Object.keys(value).length > 0, {
		message: "At least one field must be provided",
	})
	.refine(hasValidPlannedRange, {
		message: "plannedEnd must be after plannedStart",
		path: ["plannedEnd"],
	});
export type UpdateStudySession = z.infer<typeof updateStudySessionSchema>;

export const studySessionListQuerySchema = strictObject({
	taskId: idSchema.optional(),
});
export type StudySessionListQuery = z.infer<typeof studySessionListQuerySchema>;

export const studySessionResponseSchema = strictObject({
	id: idSchema,
	taskId: idSchema,
	plannedStart: timestampSchema,
	plannedEnd: timestampSchema,
	actualStart: timestampSchema.nullable(),
	actualEnd: timestampSchema.nullable(),
	notes: z.string().nullable(),
	createdAt: timestampSchema,
	updatedAt: timestampSchema,
});
export type StudySessionResponse = z.infer<typeof studySessionResponseSchema>;
