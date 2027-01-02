import { Skeleton } from "@/components/ui/skeleton";

// Mirrors the loaded courses layout (course card grid beside the
// add-course form) so the layout does not jump when the data arrives.
export function CoursesSkeleton() {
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

				<div className="mt-4 grid gap-4 sm:grid-cols-2">
					{Array.from({ length: 4 }).map((_, index) => (
						<div
							// biome-ignore lint/suspicious/noArrayIndexKey: fixed skeleton placeholders have no stable identity
							key={index}
							className="overflow-hidden rounded-2xl border border-outline bg-white shadow-[0_1px_3px_rgba(11,13,26,0.06)]"
						>
							<Skeleton className="h-1.5 w-full rounded-none bg-muted motion-reduce:animate-none" />
							<div className="p-5">
								<div className="flex min-w-0 items-center gap-3.5">
									<Skeleton className="size-12 shrink-0 rounded-2xl bg-muted motion-reduce:animate-none" />
									<div className="min-w-0 flex-1 space-y-2">
										<Skeleton
											className={`h-5 rounded-md bg-muted motion-reduce:animate-none ${index === 1 ? "w-20" : "w-36 max-w-full"}`}
										/>
										<Skeleton className="h-4 w-28 rounded-md bg-muted motion-reduce:animate-none" />
									</div>
								</div>
								<div className="mt-5 flex items-center justify-between gap-3 border-t border-outline pt-3.5">
									<Skeleton className="h-4 w-20 rounded-md bg-muted motion-reduce:animate-none" />
									<Skeleton className="h-4 w-24 rounded-md bg-muted motion-reduce:animate-none" />
								</div>
							</div>
						</div>
					))}
				</div>
			</article>

			<article className="rounded-3xl border border-outline bg-white p-5 shadow-[0_1px_3px_rgba(11,13,26,0.07)] sm:p-6 lg:col-span-4 lg:sticky lg:top-5">
				<div className="space-y-2">
					<Skeleton className="h-6 w-36 rounded-md bg-muted motion-reduce:animate-none" />
					<Skeleton className="h-4 w-56 max-w-full rounded-md bg-muted motion-reduce:animate-none" />
				</div>
				<div className="mt-5 space-y-5">
					<div className="space-y-2">
						<Skeleton className="h-4 w-24 rounded-md bg-muted motion-reduce:animate-none" />
						<Skeleton className="h-11 w-full rounded-lg bg-muted motion-reduce:animate-none" />
					</div>
					<div className="space-y-2.5">
						<Skeleton className="h-4 w-20 rounded-md bg-muted motion-reduce:animate-none" />
						<div className="flex flex-wrap gap-2.5">
							{Array.from({ length: 6 }).map((_, index) => (
								<Skeleton
									// biome-ignore lint/suspicious/noArrayIndexKey: fixed skeleton placeholders have no stable identity
									key={index}
									className="size-10 rounded-xl bg-muted motion-reduce:animate-none"
								/>
							))}
						</div>
					</div>
					<Skeleton className="h-11 w-full rounded-lg bg-muted motion-reduce:animate-none" />
				</div>
			</article>
		</div>
	);
}
