import { strictObject } from "@study-planner/shared/library/zod";
import { idSchema, timestampSchema } from "@study-planner/shared/schema/common";
import { z } from "zod";

export const progressCourseSchema = strictObject({
	id: idSchema,
	label: z.string(),
	color: z.string(),
	totalTopics: z.number().int().min(0),
	doneTopics: z.number().int().min(0),
	inProgressTopics: z.number().int().min(0),
	percent: z.number().int().min(0).max(100),
	estimatedMinutes: z.number().int().min(0),
	studiedMinutes: z.number().int().min(0),
});
export type ProgressCourse = z.infer<typeof progressCourseSchema>;

export const progressRecentTopicSchema = strictObject({
	id: idSchema,
	title: z.string(),
	subjectName: z.string(),
	completedAt: timestampSchema,
});
export type ProgressRecentTopic = z.infer<typeof progressRecentTopicSchema>;

export const progressOverdueTopicSchema = strictObject({
	id: idSchema,
	title: z.string(),
	subjectName: z.string(),
	dueAt: timestampSchema,
});
export type ProgressOverdueTopic = z.infer<typeof progressOverdueTopicSchema>;

// GET /progress response. Every figure is derived server-side from the
// user's subjects, tasks and study sessions; minutes are whole minutes.
// `courses` only contains courses that have at least one topic, while
// `hasCourses` lets the client distinguish "no courses yet" from
// "courses but no topics yet". Studied minutes only count sessions with
// both actual start and end recorded.
export const progressResponseSchema = strictObject({
	hasCourses: z.boolean(),
	totalTopics: z.number().int().min(0),
	doneTopics: z.number().int().min(0),
	inProgressTopics: z.number().int().min(0),
	todoTopics: z.number().int().min(0),
	percent: z.number().int().min(0).max(100),
	doneEstimatedMinutes: z.number().int().min(0),
	studiedMinutes: z.number().int().min(0),
	plannedSessionMinutes: z.number().int().min(0),
	sessionCount: z.number().int().min(0),
	courses: z.array(progressCourseSchema),
	recentCompleted: z.array(progressRecentTopicSchema),
	overdueTopics: z.array(progressOverdueTopicSchema),
});
export type ProgressResponse = z.infer<typeof progressResponseSchema>;
