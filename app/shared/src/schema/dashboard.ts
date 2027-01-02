import { strictObject } from "@study-planner/shared/library/zod";
import { idSchema } from "@study-planner/shared/schema/common";
import { z } from "zod";

export const dashboardWeekQuerySchema = strictObject({
	// Any date in the desired week; the server snaps it to that week's
	// Monday. Defaults to the current week when omitted.
	date: z.iso.date().optional(),
});
export type DashboardWeekQuery = z.infer<typeof dashboardWeekQuerySchema>;

export const dashboardWeekBlockSchema = strictObject({
	id: idSchema,
	title: z.string(),
	minutes: z.number().int().min(0),
	subjectName: z.string(),
	subjectColor: z.string(),
	// The topic and course behind this block, so the dashboard card can
	// link to the topic detail (and its course detail) instead of just
	// showing the planned session's own id.
	taskId: idSchema,
	subjectId: idSchema,
});
export type DashboardWeekBlock = z.infer<typeof dashboardWeekBlockSchema>;

export const dashboardWeekDaySchema = strictObject({
	date: z.iso.date(),
	blocks: z.array(dashboardWeekBlockSchema),
});
export type DashboardWeekDay = z.infer<typeof dashboardWeekDaySchema>;

export const dashboardTopicSummarySchema = strictObject({
	id: idSchema,
	title: z.string(),
});
export type DashboardTopicSummary = z.infer<typeof dashboardTopicSummarySchema>;

export const dashboardTopicGroupSchema = strictObject({
	id: idSchema,
	label: z.string(),
	color: z.string(),
	topics: z.array(dashboardTopicSummarySchema),
});
export type DashboardTopicGroup = z.infer<typeof dashboardTopicGroupSchema>;

export const dashboardFocusBlockSchema = strictObject({
	id: z.string(),
	kind: z.enum(["focus", "break"]),
	minutes: z.number().int().min(0),
});
export type DashboardFocusBlock = z.infer<typeof dashboardFocusBlockSchema>;

export const dashboardWeekResponseSchema = strictObject({
	weekStart: z.iso.date(),
	weekLabel: z.string(),
	days: z.array(dashboardWeekDaySchema),
	topicGroups: z.array(dashboardTopicGroupSchema),
	focusBlocks: z.array(dashboardFocusBlockSchema),
});
export type DashboardWeekResponse = z.infer<typeof dashboardWeekResponseSchema>;
