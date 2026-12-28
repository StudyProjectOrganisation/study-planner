import { Blocks } from "lucide-react";

export function BlockTimeline() {
	return (
		<article className="rounded-lg border border-outline bg-background p-5 sm:p-6">
			<div className="flex items-start gap-3">
				<span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-surface-container-low text-primary">
					<Blocks aria-hidden="true" className="size-4.5" strokeWidth={1.75} />
				</span>
				<div>
					<h3 className="type-headline-md text-on-surface">
						Focus blocks that fit
					</h3>
					<p className="mt-1 type-body-sm text-on-surface-muted">
						Long topics split into parts, never past 90 minutes.
					</p>
				</div>
			</div>

			<div className="mt-5 rounded-lg bg-surface-container-low p-4 sm:p-5">
				<div className="flex items-stretch gap-1.5">
					<div className="flex h-11 flex-1 items-center justify-center rounded-md bg-primary px-2 type-caption font-medium text-on-primary">
						45 min focus
					</div>
					<div className="flex h-11 w-16 items-center justify-center rounded-md border border-dashed border-outline-variant bg-background px-1 text-center type-caption text-on-surface-muted">
						15m break
					</div>
					<div className="flex h-11 flex-1 items-center justify-center rounded-md bg-primary px-2 type-caption font-medium text-on-primary">
						45 min focus
					</div>
				</div>
				<p className="mt-3 type-caption text-on-surface-muted">
					A clear finish line for every session, with a real pause before the
					next one.
				</p>
			</div>
		</article>
	);
}
