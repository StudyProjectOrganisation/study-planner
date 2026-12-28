type StatItemProps = {
	value: string;
	label: string;
};

export function StatItem({ value, label }: StatItemProps) {
	return (
		<div className="flex flex-col gap-1.5 bg-background p-6 sm:p-7">
			<p className="type-headline-lg text-on-surface">{value}</p>
			<p className="max-w-[200px] type-body-sm text-on-surface-muted">
				{label}
			</p>
		</div>
	);
}
