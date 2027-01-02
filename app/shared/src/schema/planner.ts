import { strictObject } from "@study-planner/shared/library/zod";
import { idSchema } from "@study-planner/shared/schema/common";
import { z } from "zod";

/** What the assistant is being asked to do.
 *  - `exam-plan`: describe an exam/syllabus in text, get a study plan.
 *  - `pdf-plan`: plan from an uploaded PDF (uses `uploadId`).
 *  - `qa`: free-form question, optionally grounded in an uploaded PDF. */
export const assistantModeSchema = z.enum(["exam-plan", "pdf-plan", "qa"]);
export type AssistantMode = z.infer<typeof assistantModeSchema>;

export const plannerMessageSchema = strictObject({
	role: z.enum(["user", "assistant"]),
	content: z.string().min(1).max(20000),
});
export type PlannerMessage = z.infer<typeof plannerMessageSchema>;

export const sendPlannerMessageSchema = strictObject({
	message: z.string().trim().min(1).max(4000),
	mode: assistantModeSchema,
	/** Chat session to append this turn to. Omit to start a new session; the
	 *  server creates one, persists both turns, and returns its id. */
	chatSessionId: idSchema.optional(),
	/** Assistant message in `chatSessionId` to update in place instead of
	 *  appending a new pair of turns (used when saving a plan). */
	existingAssistantMessageId: idSchema.optional(),
	/** Conversation so far, oldest first. The server forwards it to the AI
	 *  service. When omitted for an existing session, the server loads the
	 *  stored history instead. */
	history: z.array(plannerMessageSchema).max(20).optional(),
	/** Existing upload to plan from / answer questions about (pdf-plan, qa). */
	uploadId: idSchema.optional(),
	/** Existing course the generated plan should be saved under. */
	subjectId: idSchema.optional(),
	/** When true, persisting is left to an explicit follow-up request. */
	applyPlan: z.boolean().optional(),
});
export type SendPlannerMessage = z.infer<typeof sendPlannerMessageSchema>;

export const plannerPlanTopicSchema = strictObject({
	title: z.string(),
	minutes: z.number().int().min(0),
});
export type PlannerPlanTopic = z.infer<typeof plannerPlanTopicSchema>;

export const plannerPlanBlockSchema = strictObject({
	id: z.string(),
	kind: z.enum(["focus", "break"]),
	minutes: z.number().int().min(0),
	topics: z.array(plannerPlanTopicSchema),
});
export type PlannerPlanBlock = z.infer<typeof plannerPlanBlockSchema>;

export const plannerPlanSchema = strictObject({
	/** Suggested course title when the plan is not saved to an existing course. */
	title: z.string(),
	totalMinutes: z.number().int().min(0),
	blocks: z.array(plannerPlanBlockSchema),
});
export type PlannerPlan = z.infer<typeof plannerPlanSchema>;

export const plannerResponseSchema = strictObject({
	reply: z.string(),
	mode: assistantModeSchema,
	/** Session both turns were persisted to (newly created when omitted). */
	chatSessionId: idSchema,
	/** Persisted user turn; null when an existing assistant turn was updated. */
	userMessageId: idSchema.nullable(),
	/** Persisted assistant turn (the existing one, when updated in place). */
	assistantMessageId: idSchema,
	plan: plannerPlanSchema.nullable(),
	/** Set when the plan was saved: the course and how many topics were created. */
	subjectId: idSchema.nullable(),
	topicsCreated: z.number().int().min(0),
	uploadId: idSchema.nullable(),
});
export type PlannerResponse = z.infer<typeof plannerResponseSchema>;

export const plannerStatusSchema = strictObject({
	ok: z.boolean(),
	model: z.string().nullable(),
});
export type PlannerStatus = z.infer<typeof plannerStatusSchema>;
