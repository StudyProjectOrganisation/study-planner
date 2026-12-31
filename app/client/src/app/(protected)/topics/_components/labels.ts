import type {
	TaskPriority,
	TaskStatus,
} from "@study-planner/shared/schema/task";

export const STATUS_LABELS: Record<TaskStatus, string> = {
	TODO: "To do",
	IN_PROGRESS: "In progress",
	DONE: "Done",
};

export const STATUS_OPTIONS = [
	{ value: "TODO", label: STATUS_LABELS.TODO },
	{ value: "IN_PROGRESS", label: STATUS_LABELS.IN_PROGRESS },
	{ value: "DONE", label: STATUS_LABELS.DONE },
] as const satisfies readonly { value: TaskStatus; label: string }[];

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
	URGENT: "Urgent",
	IMPORTANT: "Important",
	MEDIUM: "Medium",
	LOW: "Low",
};

export const PRIORITY_OPTIONS = [
	{ value: "URGENT", label: PRIORITY_LABELS.URGENT },
	{ value: "IMPORTANT", label: PRIORITY_LABELS.IMPORTANT },
	{ value: "MEDIUM", label: PRIORITY_LABELS.MEDIUM },
	{ value: "LOW", label: PRIORITY_LABELS.LOW },
] as const satisfies readonly { value: TaskPriority; label: string }[];
