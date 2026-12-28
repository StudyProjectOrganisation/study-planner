import type { LucideIcon } from "lucide-react";

type StepItemProps = {
	number: string;
	icon: LucideIcon;
	title: string;
	description: string;
	detail: string;
};

export function StepItem({
	number,
	icon: Icon,
	title,
	description,
	detail,
}: StepItemProps) {
	return (
		<li className="rounded-lg border border-outline bg-background p-6 sm:p-7">
			<div className="flex items-center justify-between gap-4">
				<span className="flex size-8 items-center justify-center rounded-md bg-primary text-[13px] font-semibold text-on-primary">
					{number}
				</span>
				<span className="flex size-10 items-center justify-center rounded-md bg-surface-container-low text-on-surface">
					<Icon aria-hidden="true" className="size-5" strokeWidth={1.75} />
				</span>
			</div>
			<h3 className="mt-5 type-headline-md text-on-surface">{title}</h3>
			<p className="mt-2 max-w-[560px] type-body-sm text-on-surface-muted">
				{description}
			</p>
			<p className="mt-5 inline-flex items-center gap-2 rounded-md bg-surface-container-low px-3 py-1.5 type-caption text-on-surface-muted">
				<span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
				{detail}
			</p>
		</li>
	);
}
