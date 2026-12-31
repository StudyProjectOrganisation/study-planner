import { strictObject } from "@study-planner/shared/library/zod";
import { idSchema, timestampSchema } from "@study-planner/shared/schema/common";
import { z } from "zod";

export const taskPrioritySchema = z.enum([
	"URGENT",
	"IMPORTANT",
	"MEDIUM",
	"LOW",
]);
export type TaskPriority = z.infer<typeof taskPrioritySchema>;

export const taskStatusSchema = z.enum(["TODO", "IN_PROGRESS", "DONE"]);
export type TaskStatus = z.infer<typeof taskStatusSchema>;

export const createTaskSchema = strictObject({
	subjectId: idSchema,
	title: z.string().trim().min(1).max(200),
	description: z.string().trim().max(5000).nullable().optional(),
	dueAt: timestampSchema.nullable().optional(),
	priority: taskPrioritySchema.optional(),
	status: taskStatusSchema.optional(),
	estimatedMinutes: z.number().int().min(0).max(100000).nullable().optional(),
	completedAt: timestampSchema.nullable().optional(),
});
export type CreateTask = z.infer<typeof createTaskSchema>;

export const updateTaskSchema = createTaskSchema
	.partial()
	.refine((value) => Object.keys(value).length > 0, {
		message: "At least one field must be provided",
	});
export type UpdateTask = z.infer<typeof updateTaskSchema>;

export const taskListQuerySchema = strictObject({
	subjectId: idSchema.optional(),
	status: taskStatusSchema.optional(),
	priority: taskPrioritySchema.optional(),
});
export type TaskListQuery = z.infer<typeof taskListQuerySchema>;

export const taskResponseSchema = strictObject({
	id: idSchema,
	subjectId: idSchema,
	title: z.string(),
	description: z.string().nullable(),
	dueAt: timestampSchema.nullable(),
	priority: taskPrioritySchema,
	status: taskStatusSchema,
	estimatedMinutes: z.number().int().nullable(),
	completedAt: timestampSchema.nullable(),
	createdAt: timestampSchema,
	updatedAt: timestampSchema,
});
export type TaskResponse = z.infer<typeof taskResponseSchema>;
