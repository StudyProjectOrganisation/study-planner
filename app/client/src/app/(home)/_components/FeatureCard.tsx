import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

type FeatureBaseProps = {
	icon: LucideIcon;
	title: string;
	description: string;
};

type FeatureCardProps = FeatureBaseProps & {
	variant?: "featured" | "compact";
	className?: string;
};

export function FeatureCard({
	icon: Icon,
	title,
	description,
	variant = "compact",
	className,
}: FeatureCardProps) {
	if (variant === "featured") {
		return (
			<article
				className={cn(
					"group flex h-full flex-col justify-between rounded-lg border border-outline bg-surface-container-low p-7 transition-colors duration-150 ease-out hover:border-outline-variant sm:p-8",
					className,
				)}
			>
				<div className="flex size-12 items-center justify-center rounded-md border border-outline bg-background text-primary transition-colors duration-150 group-hover:border-primary group-hover:bg-primary group-hover:text-on-primary">
					<Icon aria-hidden="true" className="size-6" strokeWidth={1.75} />
				</div>
				<div className="mt-10 max-w-[420px]">
					<h3 className="type-headline-lg text-on-surface">{title}</h3>
					<p className="mt-3 type-body-md text-on-surface-muted">
						{description}
					</p>
				</div>
			</article>
		);
	}

	return (
		<article
			className={cn(
				"group flex h-full items-start gap-4 rounded-lg border border-outline bg-background p-6 transition-colors duration-150 ease-out hover:border-outline-variant hover:bg-surface-container-low",
				className,
			)}
		>
			<div className="flex size-10 shrink-0 items-center justify-center rounded-md border border-outline bg-surface-container-low text-primary transition-colors duration-150 group-hover:border-primary group-hover:bg-primary group-hover:text-on-primary">
				<Icon aria-hidden="true" className="size-5" strokeWidth={1.75} />
			</div>
			<div className="min-w-0">
				<h3 className="type-headline-md text-on-surface">{title}</h3>
				<p className="mt-2 type-body-sm text-on-surface-muted">{description}</p>
			</div>
		</article>
	);
}

export function FeatureRow({
	icon: Icon,
	title,
	description,
}: FeatureBaseProps) {
	return (
		<li className="grid gap-3 p-6 transition-colors duration-150 ease-out hover:bg-surface-container-low sm:grid-cols-[auto_minmax(0,0.9fr)_minmax(0,1.6fr)] sm:items-start sm:gap-6 sm:p-7">
			<div className="flex size-10 shrink-0 items-center justify-center rounded-md border border-outline bg-surface-container-low text-primary">
				<Icon aria-hidden="true" className="size-5" strokeWidth={1.75} />
			</div>
			<h3 className="self-center type-headline-md text-on-surface">{title}</h3>
			<p className="self-center type-body-sm text-on-surface-muted">
				{description}
			</p>
		</li>
	);
}
