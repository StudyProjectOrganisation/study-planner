import { strictObject } from "@study-planner/shared/library/zod";
import { idSchema, timestampSchema } from "@study-planner/shared/schema/common";
import {
	assistantModeSchema,
	plannerPlanSchema,
} from "@study-planner/shared/schema/planner";
import { z } from "zod";

/** Stored role of a chat message (matches the planner's message roles). */
export const chatMessageRoleSchema = z.enum(["user", "assistant"]);
export type ChatMessageRole = z.infer<typeof chatMessageRoleSchema>;

export const createChatSessionSchema = strictObject({
	title: z.string().trim().min(1).max(100).optional(),
	/** Last assistant mode used in the session, or the mode to start with. */
	mode: assistantModeSchema.optional(),
});
export type CreateChatSession = z.infer<typeof createChatSessionSchema>;

export const updateChatSessionSchema = strictObject({
	title: z.string().trim().min(1).max(100),
});
export type UpdateChatSession = z.infer<typeof updateChatSessionSchema>;

export const chatMessageResponseSchema = strictObject({
	id: idSchema,
	sessionId: idSchema,
	role: chatMessageRoleSchema,
	content: z.string(),
	mode: assistantModeSchema.nullable(),
	/** Study plan attached to an assistant turn, when the reply included one. */
	plan: plannerPlanSchema.nullable(),
	/** Course the turn's plan was saved to, when it was saved. */
	subjectId: idSchema.nullable(),
	/** Upload attached to a user turn, when there was one. */
	uploadId: idSchema.nullable(),
	attachmentName: z.string().nullable(),
	createdAt: timestampSchema,
});
export type ChatMessageResponse = z.infer<typeof chatMessageResponseSchema>;

export const chatSessionResponseSchema = strictObject({
	id: idSchema,
	userId: idSchema,
	title: z.string(),
	/** Last assistant mode used in the session. */
	mode: assistantModeSchema.nullable(),
	messageCount: z.number().int().min(0),
	createdAt: timestampSchema,
	updatedAt: timestampSchema,
});
export type ChatSessionResponse = z.infer<typeof chatSessionResponseSchema>;

export const chatSessionDetailResponseSchema = strictObject({
	id: idSchema,
	userId: idSchema,
	title: z.string(),
	mode: assistantModeSchema.nullable(),
	messageCount: z.number().int().min(0),
	createdAt: timestampSchema,
	updatedAt: timestampSchema,
	messages: z.array(chatMessageResponseSchema),
});
export type ChatSessionDetailResponse = z.infer<
	typeof chatSessionDetailResponseSchema
>;
