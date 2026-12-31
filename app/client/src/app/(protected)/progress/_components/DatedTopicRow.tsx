export function DatedTopicRow({
	title,
	detail,
}: {
	title: string;
	detail: string;
}) {
	return (
		<div className="min-w-0">
			<p className="truncate text-sm font-medium text-on-surface">{title}</p>
			<p className="mt-0.5 text-sm tabular-nums text-on-surface-muted">
				{detail}
			</p>
		</div>
	);
}
