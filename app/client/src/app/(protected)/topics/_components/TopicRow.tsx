import type {
	TaskResponse,
	TaskStatus,
} from "@study-planner/shared/schema/task";
import { Flag } from "lucide-react";
import Link from "next/link";
import { formatDuration } from "./duration";
import { PRIORITY_LABELS, STATUS_OPTIONS } from "./labels";

const dueFormatter = new Intl.DateTimeFormat("en-GB", {
	day: "numeric",
	month: "short",
	year: "numeric",
	timeZone: "UTC",
});

const selectClass =
	"h-10 shrink-0 rounded-lg border border-outline-variant bg-white px-2 text-sm text-on-surface transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring disabled:opacity-50";

const STATUS_DOT: Record<TaskStatus, string> = {
	TODO: "bg-outline-strong",
	IN_PROGRESS: "bg-primary",
	DONE: "bg-highlight-teal",
};

// Decorative priority flag; the priority word itself stays in the meta
// text, so colour never carries the meaning alone.
const PRIORITY_FLAG: Record<TaskResponse["priority"], string> = {
	URGENT: "text-destructive",
	IMPORTANT: "text-highlight-orange",
	MEDIUM: "text-primary",
	LOW: "text-on-surface-muted",
};

export function TopicRow({
	topic,
	isUpdating,
	onStatusChange,
}: {
	topic: TaskResponse;
	isUpdating: boolean;
	onStatusChange: (topic: TaskResponse, status: TaskStatus) => void;
}) {
	const metaParts = [
		`${PRIORITY_LABELS[topic.priority]} priority`,
		topic.estimatedMinutes && topic.estimatedMinutes > 0
			? `${formatDuration(topic.estimatedMinutes)} planned`
			: null,
		topic.dueAt ? `Due ${dueFormatter.format(new Date(topic.dueAt))}` : null,
	].filter((part): part is string => part !== null);

	return (
		<div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
			<span
				aria-hidden="true"
				className={`size-2.5 shrink-0 rounded-full ${STATUS_DOT[topic.status]}`}
			/>
			<div className="min-w-0 flex-1 basis-48">
				<h4
					className={
						topic.status === "DONE"
							? "truncate font-heading text-base font-semibold text-on-surface-muted line-through decoration-outline-strong"
							: "truncate font-heading text-base font-semibold text-on-surface"
					}
				>
					<Link
						href={`/topics/${topic.id}`}
						className="rounded-sm transition-colors duration-150 hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
					>
						{topic.title}
					</Link>
				</h4>
				<p className="mt-0.5 flex items-center gap-1.5 text-sm tabular-nums text-on-surface-muted">
					<Flag
						aria-hidden="true"
						className={`size-3.5 shrink-0 ${PRIORITY_FLAG[topic.priority]}`}
					/>
					<span>{metaParts.join(" · ")}</span>
				</p>
			</div>
			<div>
				<label htmlFor={`topic-status-${topic.id}`} className="sr-only">
					Status for {topic.title}
				</label>
				<select
					id={`topic-status-${topic.id}`}
					value={topic.status}
					disabled={isUpdating}
					onChange={(event) =>
						onStatusChange(topic, event.target.value as TaskStatus)
					}
					className={selectClass}
				>
					{STATUS_OPTIONS.map((option) => (
						<option key={option.value} value={option.value}>
							{option.label}
						</option>
					))}
				</select>
			</div>
		</div>
	);
}
