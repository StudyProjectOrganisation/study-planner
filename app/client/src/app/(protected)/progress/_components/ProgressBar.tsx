export function ProgressBar({
	value,
	label,
	color,
	className,
}: {
	value: number;
	label: string;
	color?: string;
	className?: string;
}) {
	const clamped = Math.min(100, Math.max(0, value));

	return (
		<div
			role="progressbar"
			aria-valuemin={0}
			aria-valuemax={100}
			aria-valuenow={clamped}
			aria-label={label}
			className={`h-2 overflow-hidden rounded-full bg-surface-container-low ${className ?? ""}`}
		>
			<div
				aria-hidden="true"
				className={`h-full rounded-full transition-[width] duration-150 motion-reduce:transition-none ${color ? "" : "bg-primary"}`}
				style={{
					width: `${clamped}%`,
					...(color ? { backgroundColor: color } : {}),
				}}
			/>
		</div>
	);
}
