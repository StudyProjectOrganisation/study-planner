import type {
	TaskResponse,
	TaskStatus,
} from "@study-planner/shared/schema/task";
import { formatDuration } from "./duration";
import { PRIORITY_LABELS, STATUS_OPTIONS } from "./labels";

const dueFormatter = new Intl.DateTimeFormat("en-GB", {
	day: "numeric",
	month: "short",
	year: "numeric",
	timeZone: "UTC",
});

const selectClass =
	"h-9 shrink-0 rounded-md border border-outline-variant bg-white px-2 text-sm text-on-surface transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring disabled:opacity-50";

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
			<div className="min-w-0 flex-1 basis-48">
				<h4
					className={
						topic.status === "DONE"
							? "truncate font-heading text-base font-semibold text-on-surface-muted"
							: "truncate font-heading text-base font-semibold text-on-surface"
					}
				>
					{topic.title}
				</h4>
				<p className="mt-0.5 text-sm tabular-nums text-on-surface-muted">
					{metaParts.join(" · ")}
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
