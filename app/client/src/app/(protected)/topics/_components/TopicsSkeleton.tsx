import { Skeleton } from "@/components/ui/skeleton";

// Mirrors the loaded topics layout (grouped topic panels beside the
// add-topic form) so the layout does not jump when the data arrives.
export function TopicsSkeleton() {
	return (
		<div aria-hidden="true" className="grid items-start gap-5 lg:grid-cols-12">
			<article className="rounded-3xl border border-outline bg-white p-5 shadow-[0_1px_3px_rgba(11,13,26,0.07)] sm:p-6 lg:col-span-8">
				<div className="flex flex-wrap items-start justify-between gap-3">
					<div className="space-y-2">
						<Skeleton className="h-6 w-32 rounded-md bg-muted motion-reduce:animate-none" />
						<Skeleton className="h-4 w-24 rounded-md bg-muted motion-reduce:animate-none" />
					</div>
					<Skeleton className="h-11 w-full rounded-lg bg-muted motion-reduce:animate-none sm:w-56" />
				</div>

				<div className="mt-4 inline-flex flex-wrap gap-1 rounded-2xl bg-surface-container-low p-1">
					<Skeleton className="h-8 w-24 rounded-xl bg-muted motion-reduce:animate-none" />
					<Skeleton className="h-8 w-20 rounded-xl bg-muted motion-reduce:animate-none" />
					<Skeleton className="h-8 w-28 rounded-xl bg-muted motion-reduce:animate-none" />
					<Skeleton className="h-8 w-20 rounded-xl bg-muted motion-reduce:animate-none" />
				</div>

				<div className="mt-5 space-y-4">
					{Array.from({ length: 2 }).map((_, groupIndex) => (
						<section
							// biome-ignore lint/suspicious/noArrayIndexKey: fixed skeleton placeholders have no stable identity
							key={groupIndex}
							className="overflow-hidden rounded-2xl border border-outline-variant/70 bg-surface-container-low/40"
						>
							<div className="flex flex-wrap items-baseline justify-between gap-2 px-4 pt-3.5">
								<div className="flex min-w-0 items-center gap-2">
									<Skeleton className="size-3 shrink-0 rounded-md bg-muted motion-reduce:animate-none" />
									<Skeleton className="h-5 w-32 rounded-md bg-muted motion-reduce:animate-none" />
								</div>
								<Skeleton className="h-4 w-20 shrink-0 rounded-md bg-muted motion-reduce:animate-none" />
							</div>
							<div className="mt-2 divide-y divide-outline/70">
								{Array.from({ length: groupIndex === 0 ? 2 : 1 }).map(
									(_, rowIndex) => (
										<div
											// biome-ignore lint/suspicious/noArrayIndexKey: fixed skeleton placeholders have no stable identity
											key={rowIndex}
											className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3.5"
										>
											<div className="min-w-0 flex-1 basis-48 space-y-2">
												<Skeleton
													className={`h-4 rounded-md bg-muted motion-reduce:animate-none ${rowIndex === 0 ? "w-40 max-w-full" : "w-28"}`}
												/>
												<Skeleton className="h-4 w-52 max-w-full rounded-md bg-muted motion-reduce:animate-none" />
											</div>
											<Skeleton className="h-10 w-32 shrink-0 rounded-lg bg-muted motion-reduce:animate-none" />
										</div>
									),
								)}
							</div>
						</section>
					))}
				</div>
			</article>

			<article className="rounded-3xl border border-outline bg-white p-5 shadow-[0_1px_3px_rgba(11,13,26,0.07)] sm:p-6 lg:col-span-4 lg:sticky lg:top-5">
				<div className="space-y-2">
					<Skeleton className="h-6 w-32 rounded-md bg-muted motion-reduce:animate-none" />
					<Skeleton className="h-4 w-64 max-w-full rounded-md bg-muted motion-reduce:animate-none" />
				</div>
				<div className="mt-5 space-y-5">
					{Array.from({ length: 4 }).map((_, index) => (
						<div
							// biome-ignore lint/suspicious/noArrayIndexKey: fixed skeleton placeholders have no stable identity
							key={index}
							className="space-y-2"
						>
							<Skeleton className="h-4 w-24 rounded-md bg-muted motion-reduce:animate-none" />
							<Skeleton className="h-11 w-full rounded-lg bg-muted motion-reduce:animate-none" />
						</div>
					))}
					<Skeleton className="h-11 w-full rounded-lg bg-muted motion-reduce:animate-none" />
				</div>
			</article>
		</div>
	);
}
